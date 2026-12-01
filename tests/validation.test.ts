import { test } from "node:test";
import assert from "node:assert/strict";
import {
  checkoutSchema,
  phone,
  productSchema,
  trackingSchema,
  validImage,
} from "../src/lib/validation";
const id = "12345678-1234-4234-8234-123456789abc";
const order = {
  name: "TEST ONLY",
  phone: "+234 800 000 0000",
  state: "Lagos",
  city: "Test",
  address: "TEST ONLY - no delivery",
  zone: id,
  items: [{ id, quantity: 1 }],
  idempotency: id,
  token: "a".repeat(64),
};
test("Nigerian phone numbers are normalised", () => {
  assert.equal(phone("+234 909 726 2822"), "09097262822");
  assert.equal(checkoutSchema.parse(order).phone, "08000000000");
});
test("checkout rejects invalid phone, negative or fractional quantities and empty carts", () => {
  for (const v of [
    { ...order, phone: "123" },
    { ...order, items: [] },
    { ...order, items: [{ id, quantity: -1 }] },
    { ...order, items: [{ id, quantity: 1.1 }] },
  ])
    assert.equal(checkoutSchema.safeParse(v).success, false);
});
test("browser-supplied prices are stripped from checkout payload", () => {
  const out = checkoutSchema.parse({
    ...order,
    price: 1,
    total: 1,
    items: [{ id, quantity: 2, price: 1 }],
  });
  assert.equal("price" in out, false);
  assert.equal("price" in out.items[0], false);
});
test("unverified products cannot be published", () => {
  assert.equal(
    productSchema.safeParse({
      name: "TEST",
      slug: "test",
      published: true,
      price: 1,
    }).success,
    false,
  );
  assert.equal(
    productSchema.safeParse({ name: "TEST", slug: "test", published: false })
      .success,
    true,
  );
});
test("discount cannot equal or exceed regular price", () => {
  assert.equal(
    productSchema.safeParse({
      name: "TEST",
      slug: "test",
      price: 100,
      sale_price: 200,
    }).success,
    false,
  );
});
test("tracking requires a high-entropy reference and phone", () => {
  assert.equal(
    trackingSchema.safeParse({
      reference: "LG-AB1234567890CDEF",
      phone: "08000000000",
    }).success,
    true,
  );
  assert.equal(
    trackingSchema.safeParse({ reference: "LG-1", phone: "08000000000" })
      .success,
    false,
  );
});
test("receipt signature validation rejects HTML spoofed as PNG", () => {
  assert.equal(
    validImage(Buffer.from("<script>not a png</script>"), "image/png"),
    false,
  );
  assert.equal(
    validImage(Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]), "image/png"),
    true,
  );
});
