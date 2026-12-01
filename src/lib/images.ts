import "server-only";
import sharp from "sharp";
import { validImage } from "./validation";
export async function normaliseImage(file: File) {
  if (file.size > 3 * 1024 * 1024 || file.size < 12)
    throw new Error("Choose a JPG, PNG or WebP image under 3 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!validImage(bytes, file.type))
    throw new Error("Invalid image file. Use JPG, PNG or WebP.");
  try {
    return await sharp(bytes, { limitInputPixels: 24_000_000, failOn: "error" })
      .rotate()
      .resize({
        width: 2400,
        height: 2400,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 90 })
      .toBuffer();
  } catch {
    throw new Error(
      "This image could not be decoded safely. Please choose a different image.",
    );
  }
}
