import { createClient } from "@supabase/supabase-js";
import WebSocket from "ws";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
if (process.env.ALLOW_TEST_FIXTURES !== "yes")
  throw new Error(
    "Disposable fixtures are disabled. Use ALLOW_TEST_FIXTURES=yes only on a non-selling test project.",
  );
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false }, realtime: { transport: WebSocket } },
);
const tag = crypto.randomUUID().slice(0, 8);
let product,
  zone,
  orders = [];
const cleanup = async () => {
  for (const o of orders) {
    await db.from("orders").delete().eq("id", o.id);
    await db.from("customers").delete().eq("id", o.customer_id);
  }
  if (product) await db.from("products").delete().eq("id", product.id);
  if (zone) await db.from("delivery_zones").delete().eq("id", zone.id);
};
try {
  const p = await db
    .from("products")
    .insert({
      name: "TEST CONCURRENCY ONLY",
      slug: "test-concurrency-" + tag,
      description: "TEST ONLY - no real product",
      image: "/images/IMG_7300.webp",
      price: 1,
      stock: 1,
      ingredients: "TEST ONLY",
      directions: "DO NOT USE",
      details_verified: true,
      published: true,
    })
    .select()
    .single();
  if (p.error) throw p.error;
  product = p.data;
  const z = await db
    .from("delivery_zones")
    .insert({ name: "TEST ONLY", state: "TEST", fee: 0, active: true })
    .select()
    .single();
  if (z.error) throw z.error;
  zone = z.data;
  const attempts = Array.from({ length: 2 }, () => ({
    p_customer: { name: "TEST ONLY", phone: "08000000000" },
    p_address: {
      state: "TEST",
      city: "TEST",
      address: "TEST ONLY - NO DELIVERY",
    },
    p_items: [{ id: product.id, quantity: 1 }],
    p_zone: zone.id,
    p_token_hash: createHash("sha256")
      .update(crypto.randomUUID())
      .digest("hex"),
    p_idempotency: crypto.randomUUID(),
  }));
  const r = await Promise.all(attempts.map((a) => db.rpc("create_order", a)));
  const successes = r.filter((x) => !x.error);
  assert.equal(successes.length, 1);
  const lookup = await db
    .from("orders")
    .select("id,customer_id")
    .in(
      "id",
      successes.map((x) => x.data.id),
    );
  orders = lookup.data || [];
  assert.equal(
    (await db.from("products").select("stock").eq("id", product.id).single())
      .data.stock,
    0,
  );
  console.log("PASS Concurrent checkout cannot oversell the final stock unit");
  const id = successes[0].data.id;
  const cancel = {
    p_id: id,
    p_status: "Cancelled",
    p_notes: "TEST ONLY",
    p_delivery: "",
  };
  assert.equal((await db.rpc("update_order", cancel)).error, null);
  assert.equal((await db.rpc("update_order", cancel)).error, null);
  assert.equal(
    (await db.from("products").select("stock").eq("id", product.id).single())
      .data.stock,
    1,
  );
  console.log("PASS Cancellation restores reserved stock exactly once");
  assert.ok(
    (await db.rpc("update_order", { ...cancel, p_status: "Awaiting Payment" }))
      .error,
  );
  console.log(
    "PASS Cancelled orders cannot be reopened without reserving stock",
  );
} finally {
  await cleanup();
}
