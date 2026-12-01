import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { service } from "@/lib/supabase";
import { limit, failure } from "@/lib/api";
export async function POST(req: NextRequest) {
  try {
    await limit(req, "contact", 5, 3600);
    const v = z
      .object({
        name: z.string().trim().min(2).max(100),
        email: z.email(),
        message: z.string().trim().min(10).max(4000),
        consent: z.literal(true),
      })
      .parse(await req.json());
    const { error } = await service()
      .from("contact_messages")
      .insert({ name: v.name, email: v.email, message: v.message });
    if (error)
      throw new Error("Your message could not be saved. Please use WhatsApp.");
    return NextResponse.json({
      message: "Thank you. Your message is in our inbox.",
    });
  } catch (e) {
    return failure(e);
  }
}
