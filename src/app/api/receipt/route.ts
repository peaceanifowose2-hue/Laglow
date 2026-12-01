import { NextRequest, NextResponse } from "next/server";
import { service } from "@/lib/supabase";
import { limit, failure, hash } from "@/lib/api";
import { normaliseImage } from "@/lib/images";
export async function POST(req: NextRequest) {
  try {
    await limit(req, "receipt", 6);
    if (Number(req.headers.get("content-length") || 0) > 4 * 1024 * 1024)
      throw new Error("Receipt must be under 3 MB");
    const f = await req.formData();
    const reference = String(f.get("reference") || "");
    const token = String(f.get("token") || "");
    const transaction = String(f.get("transaction_reference") || "").trim();
    const file = f.get("receipt");
    if (
      !token ||
      !transaction ||
      transaction.length > 200 ||
      !(file instanceof File) ||
      file.size > 3 * 1024 * 1024 ||
      file.size < 12
    )
      throw new Error(
        "Add a transaction reference and a JPG, PNG or WebP receipt under 3 MB.",
      );
    const bytes = await normaliseImage(file);
    const db = service();
    const { data: o } = await db
      .from("orders")
      .select("id,status,payment_status")
      .eq("reference", reference)
      .eq("token_hash", hash(token))
      .maybeSingle();
    if (!o)
      throw new Error(
        "Order access is invalid. Please use the browser where you placed the order or contact support.",
      );
    if (o.payment_status === "Paid" || o.status === "Cancelled")
      throw new Error("This order cannot accept a receipt.");
    const ext = "webp";
    const path = `${o.id}/${crypto.randomUUID()}.${ext}`;
    const { error } = await db.storage
      .from("payment-receipts")
      .upload(path, bytes, { contentType: "image/webp", upsert: false });
    if (error) throw new Error("Receipt upload failed. Please try again.");
    const { error: save } = await db.rpc("submit_payment", {
      p_order: o.id,
      p_path: path,
      p_reference: transaction,
    });
    if (save) {
      await db.storage.from("payment-receipts").remove([path]);
      throw new Error(save.message);
    }
    return NextResponse.json({
      message:
        "Your payment submission has been received. Your payment will be confirmed after verification.",
    });
  } catch (e) {
    return failure(e);
  }
}
