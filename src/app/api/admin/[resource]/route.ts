import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, service } from "@/lib/supabase";
import { failure, mutationGuard } from "@/lib/api";
import { resources } from "@/lib/resources";
import { productSchema } from "@/lib/validation";
import { z } from "zod";
import { normaliseImage } from "@/lib/images";
type Context = { params: Promise<{ resource: string }> };
export async function GET(req: NextRequest, { params }: Context) {
  try {
    await requireAdmin();
    const { resource } = await params;
    const db = service();
    if (resource === "overview") {
      const [
        { data: orders, error },
        { count: products },
        { data: low },
        { count: pending },
      ] = await Promise.all([
        db.from("orders").select("id,status,payment_status,total"),
        db.from("products").select("id", { count: "exact", head: true }),
        db.from("products").select("id,name,stock").lt("stock", 5),
        db
          .from("payment_submissions")
          .select("id", { count: "exact", head: true })
          .eq("status", "Submitted"),
      ]);
      if (error) throw error;
      const o = orders || [];
      return NextResponse.json({
        orders: o.length,
        pending: o.filter((x) => !["Delivered", "Cancelled"].includes(x.status))
          .length,
        payments: pending,
        paid: o.filter((x) => x.payment_status === "Paid").length,
        revenue: o
          .filter((x) => x.payment_status === "Paid")
          .reduce((a, b) => a + Number(b.total), 0),
        products,
        low,
      });
    }
    if (resource === "image") {
      const path = req.nextUrl.searchParams.get("path");
      if (!path || !/^[A-Za-z0-9_-]+\.(webp|png|jpe?g)$/.test(path))
        throw new Error("Invalid image path");
      const { data, error } = await db.storage
        .from("image-review")
        .download(path);
      if (error || !data) throw new Error("Image not found");
      return new NextResponse(data, {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "private, no-store",
        },
      });
    }
    if (resource === "receipt") {
      const path = req.nextUrl.searchParams.get("path");
      if (!path) throw new Error("Missing receipt path");
      const { data, error } = await db.storage
        .from("payment-receipts")
        .createSignedUrl(path, 60);
      if (error) throw error;
      return NextResponse.json(data);
    }
    if (resource === "orders") {
      const { data, error } = await db
        .from("orders")
        .select(
          "*,customers(*),order_items(*),payment_submissions(*,payment_verifications(*)),order_events(*)",
        )
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return NextResponse.json(data);
    }
    if (!resources[resource]) throw new Error("Unknown resource");
    const { data, error } = await db.from(resource).select("*").limit(1000);
    if (error) throw error;
    return NextResponse.json(data);
  } catch (e) {
    return failure(e);
  }
}
function parseFields(resource: string, input: unknown) {
  if (resource === "products") return productSchema.parse(input);
  const definition = resources[resource];
  if (!definition || definition.readonly)
    throw new Error("This resource is read only");
  const shape: Record<string, z.ZodType> = {};
  for (const f of definition.fields) {
    if (f.type === "boolean") shape[f.key] = z.boolean();
    else if (f.type === "number")
      shape[f.key] = z.number().min(0).max(999999999);
    else if (f.type === "array") shape[f.key] = z.array(z.uuid()).max(100);
    else if (f.type === "uuid")
      shape[f.key] = f.required ? z.uuid() : z.uuid().nullable();
    else {
      let s = z
        .string()
        .trim()
        .max(f.type === "textarea" ? 40000 : 2000);
      if (f.required) s = s.min(1);
      if (f.key === "slug") s = s.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      if (f.type === "image")
        s = s.refine(
          (v) =>
            !v ||
            v.startsWith("/images/") ||
            (resource === "image_reviews" &&
              /^\/api\/admin\/image\?path=[A-Za-z0-9_-]+\.(webp|png|jpe?g)$/.test(
                v,
              )) ||
            v.startsWith(
              process.env.NEXT_PUBLIC_SUPABASE_URL +
                "/storage/v1/object/public/product-images/",
            ),
          "Use a local image or uploaded product image",
        );
      if (f.key === "href")
        s = s.refine((v) => !v || /^\/(?!\/)/.test(v), "Use an internal path");
      shape[f.key] = s;
    }
  }
  const parsed = z.object(shape).parse(input) as Record<string, unknown>;
  if (resource === "business_settings") {
    if (!/^\d{10,15}$/.test(String(parsed.whatsapp)))
      throw new Error("WhatsApp number must contain international digits only");
    if (
      Number(parsed.review_rating) > 5 ||
      !Number.isInteger(parsed.review_count)
    )
      throw new Error(
        "Use a confirmed Google rating of 0–5 and a whole review count",
      );
  }
  if (
    resource === "reviews" &&
    (!Number.isInteger(parsed.rating) ||
      Number(parsed.rating) < 1 ||
      Number(parsed.rating) > 5)
  )
    throw new Error("Rating must be an integer from 1 to 5");
  if (
    resource === "business_settings" &&
    parsed.payment_confirmed &&
    (!parsed.opay_name || !/^\d{10}$/.test(String(parsed.opay_number)))
  )
    throw new Error(
      "Confirmed payment details require an account name and 10-digit account number",
    );
  return parsed;
}
export async function POST(req: NextRequest, { params }: Context) {
  try {
    mutationGuard(req);
    const admin = await requireAdmin();
    const { resource } = await params;
    const db = service();
    if (resource === "upload") {
      const f = await req.formData();
      const file = f.get("file");
      if (
        !(file instanceof File) ||
        file.size > 3 * 1024 * 1024 ||
        file.size < 12
      )
        throw new Error("Use a JPG, PNG or WebP under 3 MB");
      const bytes = await normaliseImage(file);
      const ext = "webp";
      const path = `${crypto.randomUUID()}.${ext}`;
      const privateUpload = f.get("private") === "true";
      const bucket = privateUpload ? "image-review" : "product-images";
      const { error } = await db.storage
        .from(bucket)
        .upload(path, bytes, { contentType: "image/webp" });
      if (error) throw error;
      return NextResponse.json({
        url: privateUpload
          ? "/api/admin/image?path=" + encodeURIComponent(path)
          : db.storage.from("product-images").getPublicUrl(path).data.publicUrl,
      });
    }
    const body = await req.json();
    if (resource === "verify") {
      const v = z
        .object({
          submission: z.uuid(),
          status: z.enum(["Verified", "Rejected", "Information Requested"]),
          notes: z.string().max(6000),
        })
        .parse(body);
      const { error } = await db.rpc("review_payment", {
        p_submission: v.submission,
        p_admin: admin.id,
        p_status: v.status,
        p_notes: v.notes,
      });
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }
    if (resource === "orders") {
      const v = z
        .object({
          id: z.uuid(),
          status: z.enum([
            "Awaiting Payment",
            "Payment Submitted",
            "Payment Under Review",
            "Payment Verified",
            "Processing",
            "Ready for Dispatch",
            "Shipped",
            "Delivered",
            "Cancelled",
          ]),
          internal_notes: z.string().max(6000),
          delivery_notes: z.string().max(2000),
        })
        .parse(body);
      const { error } = await db.rpc("update_order", {
        p_id: v.id,
        p_status: v.status,
        p_notes: v.internal_notes,
        p_delivery: v.delivery_notes,
      });
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }
    const values = parseFields(resource, body.values);
    let query;
    if (resource === "business_settings")
      query = db.from(resource).update(values).eq("id", "main");
    else if (body.id)
      query = db
        .from(resource)
        .update(values)
        .eq("id", z.uuid().parse(body.id));
    else query = db.from(resource).insert(values);
    const { data, error } = await query.select().single();
    if (error) throw new Error(error.message);
    return NextResponse.json(data);
  } catch (e) {
    return failure(e);
  }
}
export async function DELETE(req: NextRequest, { params }: Context) {
  try {
    mutationGuard(req);
    await requireAdmin();
    const { resource } = await params;
    if (
      !resources[resource] ||
      resources[resource].readonly ||
      resource === "business_settings"
    )
      throw new Error("Deletion is not available for this resource");
    const { id } = z.object({ id: z.uuid() }).parse(await req.json());
    const { error } = await service().from(resource).delete().eq("id", id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e) {
    return failure(e);
  }
}
