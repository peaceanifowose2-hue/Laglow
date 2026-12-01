import { NextRequest, NextResponse } from "next/server";
import { service } from "@/lib/supabase";
import { limit, failure, hash } from "@/lib/api";
import { z } from "zod";
export async function POST(req: NextRequest) {
  try {
    await limit(req, "order-access", 30);
    const v = z
      .object({
        reference: z.string().max(100),
        token: z.string().min(32).max(128),
      })
      .parse(await req.json());
    const db = service();
    const { data, error } = await db
      .from("orders")
      .select(
        "reference,total,subtotal,delivery_fee,status,payment_status,order_items(name,quantity,unit_price,image)",
      )
      .eq("reference", v.reference)
      .eq("token_hash", hash(v.token))
      .maybeSingle();
    if (error || !data)
      throw new Error(
        "Order not found. Please contact our team if you need assistance.",
      );
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (e) {
    return failure(e);
  }
}
