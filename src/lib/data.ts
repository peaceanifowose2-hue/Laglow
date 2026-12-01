import "server-only";
import { defaults, type StoreData } from "./types";
import { configured, service } from "./supabase";
export async function getStore(): Promise<StoreData> {
  const empty: StoreData = {
    products: [],
    categories: [],
    articles: [],
    reviews: [],
    collections: [],
    banners: [],
    delivery_zones: [],
    settings: defaults,
    connected: false,
    aiAvailable: false,
  };
  if (!configured()) return empty;
  try {
    const db = service();
    const results = await Promise.all([
      db
        .from("products")
        .select("*,product_images(*)")
        .eq("published", true)
        .eq("details_verified", true)
        .order("created_at", { ascending: false }),
      db.from("categories").select("*").eq("published", true),
      db
        .from("articles")
        .select("*")
        .eq("published", true)
        .order("created_at", { ascending: false }),
      db.from("reviews").select("*").eq("approved", true),
      db.from("collections").select("*").eq("published", true),
      db.from("banners").select("*").eq("published", true),
      db.from("delivery_zones").select("*").eq("active", true),
      db.from("business_settings").select("*").eq("id", "main").single(),
    ]);
    if (results.some((r) => r.error)) return empty;
    return {
      products: results[0].data || [],
      categories: results[1].data || [],
      articles: results[2].data || [],
      reviews: results[3].data || [],
      collections: results[4].data || [],
      banners: results[5].data || [],
      delivery_zones: results[6].data || [],
      settings: { ...defaults, ...results[7].data },
      connected: true,
      aiAvailable: !!process.env.GEMINI_API_KEY,
    };
  } catch {
    return empty;
  }
}
