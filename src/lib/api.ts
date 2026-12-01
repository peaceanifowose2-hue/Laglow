import "server-only";
import { createHash } from "node:crypto";
import { service } from "./supabase";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export function mutationGuard(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return;
  const url = new URL(req.url);
  const protocol =
    req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    url.protocol.replace(":", "");
  const hosts = [
    req.headers.get("host"),
    req.headers.get("x-forwarded-host")?.split(",")[0]?.trim(),
  ].filter(Boolean);
  const allowed = [url.origin, ...hosts.map((host) => `${protocol}://${host}`)];
  if (!allowed.includes(origin)) throw new Error("Invalid request origin");
}
export async function limit(
  req: NextRequest,
  scope: string,
  max = 10,
  seconds = 600,
) {
  mutationGuard(req);
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = hash(
    `${scope}:${ip}:${process.env.RATE_LIMIT_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY}`,
  );
  const { data, error } = await service().rpc("consume_rate", {
    p_key: key,
    p_max: max,
    p_seconds: seconds,
  });
  if (error) throw new Error("Please try again later");
  if (!data) throw new Error("Too many requests. Please try again later.");
}
export function failure(e: unknown) {
  const message =
    e instanceof ZodError
      ? e.issues.map((x) => x.message).join(". ")
      : e instanceof Error
        ? e.message
        : "Something went wrong. Please try again.";
  const status =
    message === "Unauthorised"
      ? 401
      : message.includes("Too many")
        ? 429
        : message.includes("not connected") || message.includes("configuration")
          ? 503
          : 400;
  return NextResponse.json({ error: message }, { status });
}
