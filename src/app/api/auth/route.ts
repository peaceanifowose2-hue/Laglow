import { NextRequest, NextResponse } from "next/server";
import { authClient, requireAdmin } from "@/lib/supabase";
import { failure, limit, mutationGuard } from "@/lib/api";
export async function POST(req: NextRequest) {
  try {
    await limit(req, "login", 8, 900);
    const v = await req.json();
    if (
      typeof v.email !== "string" ||
      typeof v.password !== "string" ||
      v.email.length > 254 ||
      v.password.length > 200
    )
      throw new Error("Enter your email and password");
    const a = await authClient();
    const { error } = await a.auth.signInWithPassword({
      email: v.email,
      password: v.password,
    });
    if (error) throw new Error("Invalid email or password");
    try {
      await requireAdmin();
    } catch {
      await a.auth.signOut();
      throw new Error("Unauthorised");
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return failure(e);
  }
}
export async function DELETE(req: NextRequest) {
  try {
    mutationGuard(req);
    const a = await authClient();
    await a.auth.signOut();
    return NextResponse.json({ ok: true });
  } catch (e) {
    return failure(e);
  }
}
