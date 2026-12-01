import { z } from "zod";
export const phone = (s: string) => {
  const n = s.replace(/\D/g, "");
  return n.startsWith("234") ? "0" + n.slice(3) : n;
};
export const phoneSchema = z
  .string()
  .transform(phone)
  .pipe(
    z
      .string()
      .regex(/^0[789][01]\d{8}$/, "Enter a valid Nigerian phone number"),
  );
const short = (n = 200) => z.string().trim().min(1).max(n);
export const checkoutSchema = z.object({
  name: short(100),
  phone: phoneSchema,
  whatsapp: z.string().max(30).optional(),
  email: z.union([z.email(), z.literal("")]).optional(),
  state: short(100),
  city: short(100),
  address: short(500),
  instructions: z.string().max(1000).optional(),
  zone: z.uuid(),
  items: z
    .array(
      z.object({ id: z.uuid(), quantity: z.number().int().min(1).max(99) }),
    )
    .min(1)
    .max(30),
  idempotency: z.uuid(),
  token: z.string().min(32).max(128),
});
export const productSchema = z
  .object({
    name: short(),
    slug: short().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    description: z.string().max(12000).default(""),
    image: z.string().max(2000).default(""),
    price: z.number().positive().nullable().default(null),
    sale_price: z.number().positive().nullable().default(null),
    category_id: z.uuid().nullable().default(null),
    ingredients: z.string().max(6000).default(""),
    intended_use: z.string().max(2000).default(""),
    directions: z.string().max(6000).default(""),
    skin_types: z.array(z.string().max(100)).default([]),
    warnings: z.string().max(6000).default(""),
    stock: z.number().int().min(0).default(0),
    featured: z.boolean().default(false),
    bestseller: z.boolean().default(false),
    published: z.boolean().default(false),
    details_verified: z.boolean().default(false),
  })
  .refine(
    (p) => !p.sale_price || (!!p.price && p.sale_price < p.price),
    "Discount must be less than the regular price",
  )
  .refine(
    (p) =>
      !p.published ||
      (p.details_verified &&
        p.price &&
        p.ingredients &&
        p.directions &&
        p.description &&
        p.image),
    "Publishing requires verified details, price, ingredients, directions, description and an image",
  );
export const trackingSchema = z.object({
  reference: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^LG-[A-F0-9]{16}$/),
  phone: phoneSchema,
});
export function validImage(bytes: Uint8Array, mime: string) {
  return (
    (mime === "image/jpeg" &&
      bytes[0] === 255 &&
      bytes[1] === 216 &&
      bytes[2] === 255) ||
    (mime === "image/png" &&
      bytes[0] === 137 &&
      bytes[1] === 80 &&
      bytes[2] === 78 &&
      bytes[3] === 71) ||
    (mime === "image/webp" &&
      Buffer.from(bytes.subarray(0, 4)).toString() === "RIFF" &&
      Buffer.from(bytes.subarray(8, 12)).toString() === "WEBP")
  );
}
