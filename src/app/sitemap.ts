import type { MetadataRoute } from "next";
import { getStore } from "@/lib/data";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const d = await getStore();
  return [
    ...[
      "",
      "shop",
      "categories",
      "about",
      "journal",
      "contact",
      "consultant",
      "privacy",
      "terms",
    ].map((s) => ({ url: url + "/" + s })),
    ...d.products.map((p) => ({
      url: url + "/product/" + p.slug,
      lastModified: new Date(p.created_at),
    })),
    ...d.articles.map((a) => ({
      url: url + "/journal/" + a.slug,
      lastModified: new Date(a.created_at),
    })),
  ];
}
