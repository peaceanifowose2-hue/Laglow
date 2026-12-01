import { NextRequest, NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validation";
import { service } from "@/lib/supabase";
import { limit, failure, hash } from "@/lib/api";
export async function POST(req: NextRequest) {
  try {
    await limit(req, "checkout", 8);
    const v = checkoutSchema.parse(await req.json());
    const { data, error } = await service().rpc("create_order", {
      p_customer: {
        name: v.name,
        phone: v.phone,
        email: v.email,
        whatsapp: v.whatsapp,
      },
      p_address: {
        state: v.state,
        city: v.city,
        address: v.address,
        instructions: v.instructions,
      },
      p_items: v.items,
      p_zone: v.zone,
      p_token_hash: hash(v.token),
      p_idempotency: v.idempotency,
    });
    if (error) throw new Error(error.message);
    return NextResponse.json(data);
  } catch (e) {
    return failure(e);
  }
}
