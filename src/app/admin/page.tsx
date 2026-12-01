import { Admin, AdminLogin } from "@/components/admin";
import { configured, requireAdmin } from "@/lib/supabase";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Private Admin Studio",
  robots: { index: false, follow: false },
};
export default async function Page() {
  let authorised = false;
  if (configured()) {
    try {
      await requireAdmin();
      authorised = true;
    } catch {}
  }
  return authorised ? <Admin /> : <AdminLogin configured={configured()} />;
}
