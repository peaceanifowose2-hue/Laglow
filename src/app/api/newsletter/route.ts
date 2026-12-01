import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { service } from "@/lib/supabase";
import { limit, failure } from "@/lib/api";
export async function POST(req: NextRequest) {
  try {
    await limit(req, "newsletter", 5, 3600);
    const v = z
      .object({ email: z.email(), consent: z.literal(true) })
      .parse(await req.json());
    const { error } = await service()
      .from("newsletter_subscribers")
      .upsert(
        { email: v.email.toLowerCase() },
        { onConflict: "email", ignoreDuplicates: true },
      );
    if (error)
      throw new Error("Unable to subscribe right now. Please try later.");
    return NextResponse.json({
      message: "You’re on the list. Thank you for joining us.",
    });
  } catch (e) {
    return failure(e);
  }
}
