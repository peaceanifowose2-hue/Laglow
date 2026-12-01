/** Owner-operated bootstrap. Never run with an email you have not authorised. */
import { createClient } from "@supabase/supabase-js";
import WebSocket from "ws";
const {
  NEXT_PUBLIC_SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  ADMIN_EMAIL,
  ADMIN_INITIAL_PASSWORD,
} = process.env;
if (
  !NEXT_PUBLIC_SUPABASE_URL ||
  !SUPABASE_SERVICE_ROLE_KEY ||
  !ADMIN_EMAIL ||
  !ADMIN_INITIAL_PASSWORD ||
  ADMIN_INITIAL_PASSWORD.length < 14
)
  throw new Error(
    "Set Supabase variables, ADMIN_EMAIL and a unique ADMIN_INITIAL_PASSWORD (14+ characters) in your local environment. Do not put passwords into source files.",
  );
const db = createClient(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
  realtime: { transport: WebSocket },
});
const result = await db.auth.admin.createUser({
  email: ADMIN_EMAIL,
  password: ADMIN_INITIAL_PASSWORD,
  email_confirm: true,
});
if (result.error) throw new Error(result.error.message);
const { error } = await db
  .from("admins")
  .insert({ user_id: result.data.user.id });
if (error) {
  await db.auth.admin.deleteUser(result.data.user.id);
  throw error;
}
console.log(
  "Authorised administrator created. Sign in at /admin. The password was not printed or saved. Use a password manager.",
);
