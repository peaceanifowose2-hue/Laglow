// Run after migrations. Only genuine supplied images and non-product-specific educational articles.
// node --env-file=.env.local --import tsx scripts/seed.mts
import WebSocket from "ws";
import { createClient } from "@supabase/supabase-js";
import { readFile } from "node:fs/promises";
import { editorial } from "../src/lib/editorial";
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { realtime: { transport: WebSocket } },
);
for (const id of [
  "IMG_7299",
  "IMG_7300",
  "IMG_7301",
  "IMG_7302",
  "IMG_7303",
  "IMG_7304",
  "IMG_7305",
  "IMG_7306",
]) {
  // Review-only comparisons and unknown products stay in a PRIVATE bucket, never public storage.
  const privateImage = [
    "IMG_7299",
    "IMG_7301",
    "IMG_7302",
    "IMG_7305",
    "IMG_7306",
  ].includes(id);
  if (privateImage) {
    const { error } = await db.storage
      .from("image-review")
      .upload(id + ".webp", await readFile("assets/private/" + id + ".webp"), {
        contentType: "image/webp",
        upsert: true,
      });
    if (error) throw error;
    continue;
  }
  const { error } = await db.storage
    .from("product-images")
    .upload(
      "originals/" + id + ".webp",
      await readFile("public/images/" + id + ".webp"),
      { contentType: "image/webp", upsert: true },
    );
  if (error) throw error;
  const url = db.storage
    .from("product-images")
    .getPublicUrl("originals/" + id + ".webp").data.publicUrl;
  const { error: update } = await db
    .from("image_reviews")
    .update({ url })
    .eq("url", "/images/" + id + ".webp");
  if (update) throw update;
}
for (const { id, tag, ...article } of editorial) {
  const { error } = await db
    .from("articles")
    .upsert({ ...article, published: true }, { onConflict: "slug" });
  if (error) throw error;
}
console.log(
  "Approved-use business photographs synced. Three educational articles are editable in the admin. No product or delivery facts invented.",
);
