import { NextRequest, NextResponse } from "next/server";
import { trackingSchema } from "@/lib/validation";
import { service } from "@/lib/supabase";
import { limit, failure } from "@/lib/api";
export async function POST(req: NextRequest) {
  try {
    await limit(req, "track", 10);
    const v = trackingSchema.parse(await req.json());
    const db = service();
    const { data, error } = await db
      .from("orders")
      .select("id,reference,status,payment_status,delivery_notes,created_at")
      .eq("reference", v.reference)
      .eq("phone", v.phone)
      .maybeSingle();
    if (error || !data)
      throw new Error(
        "No matching order was found. Check your reference and checkout phone number.",
      );
    const { data: events } = await db
      .from("order_events")
      .select("status,note,created_at")
      .eq("order_id", data.id)
      .order("created_at");
    const { id, ...safe } = data;
    return NextResponse.json(
      { ...safe, events: events || [] },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    return failure(e);
  }
}
