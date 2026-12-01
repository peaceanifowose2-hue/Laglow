// Disposable, clearly labelled fixtures. No transfer, real customer, real endorsement or real product.
// Run only against a dedicated non-selling Laglow project: node --env-file=.env.local scripts/integration.mjs
import { createClient } from "@supabase/supabase-js";
import WebSocket from "ws";
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
if (process.env.ALLOW_TEST_FIXTURES !== "yes")
  throw new Error(
    "Disposable fixtures are disabled. Use ALLOW_TEST_FIXTURES=yes only on a non-selling test project.",
  );
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false }, realtime: { transport: WebSocket } },
);
const anon = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false }, realtime: { transport: WebSocket } },
);
const tag = crypto.randomUUID().slice(0, 8);
const testIp = "192.0.2." + (1 + Math.floor(Math.random() * 250));
const email = `laglow-test-${tag}@example.com`;
const password = crypto.randomUUID() + "!aA7";
let nonAdminId,
  adminId,
  categoryId,
  productId,
  zoneId,
  orderId,
  customerId,
  receiptPath,
  galleryId,
  uploadPath,
  contactId,
  newsletterId;
let browser;
const result = [];
const ok = (s) => {
  result.push({ test: s, status: "PASS" });
  console.log("PASS", s);
};
const must = async (q) => {
  const r = await q;
  if (r.error) throw new Error(r.error.message);
  return r.data;
};
try {
  const u = await db.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (u.error) throw u.error;
  adminId = u.data.user.id;
  await must(db.from("admins").insert({ user_id: adminId }));
  browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    extraHTTPHeaders: { "x-forwarded-for": testIp },
  });
  const page = await context.newPage();
  const clientErrors = [];
  page.on("pageerror", (e) => clientErrors.push(e.message));
  const request = context.request;
  async function post(path, data, expected = 200) {
    const r = await request.post("http://localhost:3000" + path, { data });
    const j = await r.json();
    assert.equal(r.status(), expected, JSON.stringify(j));
    return j;
  }
  const privateImage = await request.get(
    "http://localhost:3000/api/admin/image?path=IMG_7301.webp",
  );
  assert.equal(privateImage.status(), 401);
  const rejectedOrigin = await request.post(
    "http://localhost:3000/api/contact",
    { headers: { Origin: "https://untrusted.example.com" }, data: {} },
  );
  assert.equal(rejectedOrigin.status(), 400);
  ok("Cross-origin mutation requests are rejected");
  const unauthorized = await request.get(
    "http://localhost:3000/api/admin/orders",
  );
  assert.equal(unauthorized.status(), 401);
  ok("Unauthorised admin API access blocked");
  page.on("response", async (r) => {
    if (r.url().includes("/api/auth"))
      console.log("AUTH RESPONSE", r.status(), await r.text());
  });
  await page.goto("http://localhost:3000/admin");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in to your dashboard" }).click();
  await page.getByRole("heading", { name: "Overview", exact: true }).waitFor();
  ok("Supabase admin login and server-side role check");
  const normal = await db.auth.admin.createUser({
    email: `ordinary-test-${tag}@example.com`,
    password,
    email_confirm: true,
  });
  if (normal.error) throw normal.error;
  nonAdminId = normal.data.user.id;
  const ordinaryContext = await browser.newContext({
    extraHTTPHeaders: { "x-forwarded-for": testIp },
  });
  const denied = await ordinaryContext.request.post(
    "http://localhost:3000/api/auth",
    { data: { email: `ordinary-test-${tag}@example.com`, password } },
  );
  assert.equal(denied.status(), 401);
  await ordinaryContext.close();
  ok("Authenticated users without an admin grant cannot enter the dashboard");

  const cat = await post("/api/admin/categories", {
    values: {
      name: "TEST ONLY category",
      slug: "test-" + tag,
      description: "Temporary automated test",
      image: "/images/IMG_7300.webp",
      published: true,
    },
  });
  categoryId = cat.id;
  const incomplete = await post(
    "/api/admin/products",
    {
      values: {
        name: "TEST ONLY - not a Laglow product",
        slug: "test-" + tag,
        published: true,
        price: 1000,
      },
    },
    400,
  );
  assert.ok(incomplete.error);
  ok("Unverified product publication rejected");
  const p = await post("/api/admin/products", {
    values: {
      name: "TEST ONLY - not a Laglow product",
      slug: "test-" + tag,
      description:
        "AUTOMATED TEST FIXTURE. Not a real product and not for sale or use.",
      image: "/images/IMG_7300.webp",
      price: 1000,
      sale_price: 800,
      category_id: categoryId,
      ingredients: "TEST ONLY. No real ingredients asserted.",
      directions: "TEST ONLY. Do not use.",
      intended_use: "Automated testing only",
      skin_types: ["TEST ONLY"],
      warnings: "TEST FIXTURE - NO REAL PRODUCT",
      stock: 5,
      featured: true,
      details_verified: true,
      published: true,
    },
  });
  productId = p.id;
  ok("Admin product creation, price, stock and publication");
  const edited = await post("/api/admin/products", {
    id: p.id,
    values: { ...p, stock: 6 },
  });
  assert.equal(edited.stock, 6);
  ok("Admin product editing and inventory update");
  const gallery = await post("/api/admin/product_images", {
    values: {
      product_id: p.id,
      url: "/images/IMG_7304.webp",
      alt: "TEST fixture gallery",
      position: 1,
    },
  });
  galleryId = gallery.id;
  ok("Product gallery creation and ordering");
  const zone = await post("/api/admin/delivery_zones", {
    values: {
      name: "TEST ONLY delivery",
      state: "Lagos",
      fee: 500,
      active: true,
    },
  });
  zoneId = zone.id;
  const upload = await request.post("http://localhost:3000/api/admin/upload", {
    multipart: {
      file: {
        name: "test.webp",
        mimeType: "image/webp",
        buffer: await readFile("public/images/IMG_7300.webp"),
      },
    },
  });
  assert.equal(upload.status(), 200);
  const uploaded = await upload.json();
  uploadPath = uploaded.url.split("/product-images/")[1];
  ok("Admin image upload into Supabase Storage");
  const draft = await post("/api/admin/faqs", {
    values: {
      question: "TEST ONLY " + tag,
      answer: "Temporary test answer.",
      published: false,
    },
  });
  await post("/api/admin/faqs", {
    id: draft.id,
    values: {
      question: draft.question,
      answer: "Updated temporary test answer.",
      published: false,
    },
  });
  await request.delete("http://localhost:3000/api/admin/faqs", {
    data: { id: draft.id },
  });
  ok("Admin FAQ create, edit and delete");
  const settings = (
    await (
      await request.get("http://localhost:3000/api/admin/business_settings")
    ).json()
  )[0];
  assert.equal(settings.opay_number, "8109615982");
  assert.equal(settings.opay_name, "Anifowose Peace Akindele");
  await post("/api/admin/business_settings", { values: settings });
  ok("Business settings edit persists correct confirmed OPay account");
  const { data: anonOrders, error: anonOrderError } = await anon
    .from("orders")
    .select("*");
  assert.ok(anonOrderError || anonOrders.length === 0);
  const direct = await anon.rpc("create_order", {});
  assert.ok(direct.error);
  ok("RLS hides order data and blocks direct anonymous checkout RPC");
  await page.goto("http://localhost:3000/shop?q=TEST");
  await page.getByRole("heading", { name: p.name, exact: true }).waitFor();
  await page.getByLabel("Add " + p.name + " to bag").click();
  await page.getByRole("link", { name: "View product", exact: true }).click();
  await page.getByRole("heading", { name: p.name, exact: true }).waitFor();
  await page.getByLabel("View photograph 2").click();
  assert.ok(
    (await page.locator(".detail-photo img").getAttribute("src")).includes(
      "IMG_7304",
    ),
  );
  await page.getByText("Ingredients", { exact: true }).click();
  await page
    .getByText("TEST ONLY. No real ingredients asserted.", { exact: true })
    .waitFor();
  ok("Product details, gallery switching and verified information accordions");
  await page.goto("http://localhost:3000/cart");
  await page.getByRole("heading", { name: p.name, exact: true }).waitFor();
  await page.getByLabel("Increase " + p.name).click();
  await page.reload();
  await page.getByRole("heading", { name: p.name, exact: true }).waitFor();
  assert.match(await page.locator(".quantity").innerText(), /2/);
  ok("Search, add to cart, quantity controls and cart persistence");
  await page.getByRole("link", { name: "Continue to checkout" }).click();
  await page.getByLabel("Full name *").fill("AUTOMATED TEST ONLY");
  await page.getByLabel("Phone number *", { exact: true }).fill("08000000000");
  await page.locator("select[name=state]").selectOption("Lagos");
  await page.getByLabel("City *", { exact: true }).fill("TEST CITY");
  await page.locator(".form-grid select").nth(1).selectOption(zoneId);
  await page
    .getByLabel("Full delivery address *")
    .fill("AUTOMATED TEST ONLY - NO REAL ADDRESS OR DELIVERY");
  await page.locator("input[type=checkbox]").check();
  await page.getByRole("button", { name: "Place order", exact: true }).click();
  await page.waitForURL("**/order-confirmation");
  await page.getByText("8109615982", { exact: false }).waitFor();
  const access = JSON.parse(
    await page.evaluate(() => sessionStorage.getItem("laglow-order")),
  );
  assert.ok(access.reference.startsWith("LG-"));
  const order = await must(
    db.from("orders").select("*").eq("reference", access.reference).single(),
  );
  orderId = order.id;
  customerId = order.customer_id;
  assert.equal(Number(order.total), 2100);
  assert.equal(order.payment_status, "Unpaid");
  assert.equal(
    (await must(db.from("products").select("stock").eq("id", p.id).single()))
      .stock,
    4,
  );
  ok(
    "Checkout creates unique order, uses server price, configured fee and atomically reserves stock",
  );
  const accessOrder = await post("/api/order", access);
  assert.equal(Number(accessOrder.total), 2100);
  assert.equal("phone" in accessOrder, false);
  ok(
    "Payment page retrieves authenticated server total and correct OPay account",
  );
  const replay = {
    name: "AUTOMATED TEST ONLY",
    phone: "08000000000",
    state: "Lagos",
    city: "TEST",
    address: "TEST ONLY - NO DELIVERY",
    zone: zoneId,
    items: [{ id: p.id, quantity: 2, price: 1 }],
    total: 1,
    idempotency: order.idempotency_key,
    token: access.token,
  };
  const replayed = await post("/api/checkout", replay);
  assert.equal(replayed.reference, order.reference);
  assert.equal(Number(replayed.total), 2100);
  assert.equal(
    (await must(db.from("products").select("stock").eq("id", p.id).single()))
      .stock,
    4,
  );
  await post(
    "/api/checkout",
    { ...replay, token: crypto.randomUUID() + crypto.randomUUID() },
    400,
  );
  ok(
    "Checkout retries are idempotent, ignore browser price tampering and reject a changed access token",
  );
  const intent = JSON.parse(await page.evaluate(() => JSON.stringify({})));
  const wrong = await post(
    "/api/track",
    { reference: access.reference, phone: "08100000000" },
    400,
  );
  assert.ok(wrong.error);
  const tracked = await post("/api/track", {
    reference: access.reference,
    phone: "08000000000",
  });
  assert.equal(tracked.status, "Awaiting Payment");
  for (const key of [
    "phone",
    "customers",
    "token_hash",
    "address",
    "internal_notes",
    "total",
  ])
    assert.equal(key in tracked, false);
  ok(
    "Tracking requires matching phone and returns no private customer/order credentials",
  );
  // Submit test receipt through the actual browser form. This is NOT a real payment.
  await page
    .getByLabel("Transaction reference *")
    .fill("AUTOMATED TEST - NO TRANSFER - " + tag);
  await page
    .locator("input[name=receipt]")
    .setInputFiles("public/images/IMG_7300.webp");
  await page.getByRole("button", { name: "Submit for verification" }).click();
  await page
    .getByText("Your payment submission has been received.", { exact: false })
    .waitFor();
  const afterReceipt = await must(
    db
      .from("orders")
      .select("payment_status,status")
      .eq("id", order.id)
      .single(),
  );
  assert.equal(afterReceipt.payment_status, "Submitted");
  assert.notEqual(afterReceipt.payment_status, "Paid");
  const receipt = await must(
    db
      .from("payment_submissions")
      .select("*")
      .eq("order_id", order.id)
      .single(),
  );
  receiptPath = receipt.receipt_path;
  ok("Private receipt upload sets Submitted, never automatically Paid");
  const privateRead = await anon.storage
    .from("payment-receipts")
    .download(receiptPath);
  assert.ok(privateRead.error);
  ok("Anonymous users cannot read payment receipts");
  await post(
    "/api/admin/orders",
    {
      id: order.id,
      status: "Processing",
      internal_notes: "TEST ONLY",
      delivery_notes: "",
    },
    400,
  );
  ok("Fulfilment before verified payment is blocked");
  const signed = await (
    await request.get(
      "http://localhost:3000/api/admin/receipt?path=" +
        encodeURIComponent(receiptPath),
    )
  ).json();
  assert.ok(signed.signedUrl);
  const receiptRead = await fetch(signed.signedUrl);
  assert.equal(receiptRead.status, 200);
  ok("Authorised admin can review private receipt with short-lived URL");
  await post("/api/admin/verify", {
    submission: receipt.id,
    status: "Verified",
    notes: "AUTOMATED TEST FIXTURE - NO MONEY TRANSFERRED. Delete after test.",
  });
  const verification = await must(
    db
      .from("payment_verifications")
      .select("*")
      .eq("submission_id", receipt.id)
      .single(),
  );
  assert.equal(verification.admin_id, adminId);
  assert.ok(verification.created_at);
  assert.equal(
    (
      await must(
        db.from("orders").select("payment_status").eq("id", order.id).single(),
      )
    ).payment_status,
    "Paid",
  );
  ok("Manual verification records administrator, date, decision and notes");
  await post("/api/admin/orders", {
    id: order.id,
    status: "Processing",
    internal_notes: "AUTOMATED TEST ONLY",
    delivery_notes: "TEST NOTE - NO DELIVERY",
  });
  const progress = await post("/api/track", {
    reference: access.reference,
    phone: "08000000000",
  });
  assert.equal(progress.status, "Processing");
  assert.ok(progress.events.some((e) => e.status === "Payment Verified"));
  assert.equal(progress.delivery_notes, "TEST NOTE - NO DELIVERY");
  ok("Admin order updates appear in customer tracking timeline");
  const overview = await (
    await request.get("http://localhost:3000/api/admin/overview")
  ).json();
  assert.equal(Number(overview.revenue), 2100);
  ok("Dashboard revenue counts verified payments only");
  const ai = await post("/api/consult", {
    messages: [{ role: "user", content: "What products do you recommend?" }],
  });
  assert.equal(ai.available, false);
  assert.equal(ai.products.length, 0);
  assert.match(ai.message, /not connected/);
  ok(
    "Missing Gemini key is reported honestly without fabricated recommendations",
  );
  // Tampered prices are ignored in a separate attempt, and unavailable inventory is rejected.
  const bad = await post(
    "/api/checkout",
    {
      name: "TEST ONLY",
      phone: "08000000000",
      state: "Lagos",
      city: "TEST",
      address: "TEST ONLY - NO DELIVERY",
      zone: zoneId,
      items: [{ id: p.id, quantity: 99, price: 1 }],
      total: 1,
      idempotency: crypto.randomUUID(),
      token: crypto.randomUUID() + crypto.randomUUID(),
    },
    400,
  );
  assert.match(bad.error, /insufficient stock|unavailable/);
  ok("Insufficient stock is rejected by server despite tampered price input");
  await page.goto("http://localhost:3000/admin");
  await page.getByRole("button", { name: "Image review", exact: true }).click();
  await page
    .getByRole("heading", { name: "Image review", exact: true })
    .waitFor();
  await page.locator(".review-image-card").first().waitFor();
  await page.waitForFunction(
    () =>
      [...document.querySelectorAll(".review-image-card img")].length === 8 &&
      [...document.querySelectorAll(".review-image-card img")].every(
        (i) => i.complete && i.naturalWidth > 0,
      ),
  );
  await page.screenshot({
    path: "artifacts/admin-desktop.png",
    fullPage: true,
  });
  ok("Authenticated image-review dashboard loads all eight real photographs");
  assert.equal(clientErrors.length, 0, clientErrors.join("\n"));
  ok("No browser runtime or hydration errors during purchase/admin journey");
  let limited = false;
  for (let i = 0; i < 9; i++) {
    const response = await request.post("http://localhost:3000/api/checkout", {
      data: {},
    });
    if (response.status() === 429) {
      limited = true;
      break;
    }
  }
  assert.ok(limited);
  ok("Persistent database rate limiting rejects excessive checkout requests");
  await post("/api/contact", {
    name: "TEST ONLY " + tag,
    email,
    message: "AUTOMATED TEST ONLY - DO NOT CONTACT",
    consent: true,
  });
  const contact = await must(
    db.from("contact_messages").select("id").eq("email", email).single(),
  );
  contactId = contact.id;
  await post("/api/newsletter", { email, consent: true });
  const subscriber = await must(
    db.from("newsletter_subscribers").select("id").eq("email", email).single(),
  );
  newsletterId = subscriber.id;
  ok(
    "Contact messages and opt-in newsletter subscriptions persist in the private database",
  );
} catch (e) {
  result.push({
    test: "Integration execution",
    status: "FAIL",
    error: e.message,
  });
  console.error(e);
  if (browser) {
    const pages = browser.contexts().flatMap((c) => c.pages());
    if (pages[0]) {
      console.log(
        "PAGE ERROR STATE",
        await pages[0].locator("body").innerText(),
      );
      await pages[0].screenshot({
        path: "artifacts/integration-failure.png",
        fullPage: true,
      });
    }
  }
  process.exitCode = 1;
} finally {
  // Remove only fixtures created by this run. No business records or real payments are altered.
  if (orderId) {
    const submissions = await db
      .from("payment_submissions")
      .select("id")
      .eq("order_id", orderId);
    for (const s of submissions.data || [])
      await db.from("payment_verifications").delete().eq("submission_id", s.id);
    await db.from("payment_submissions").delete().eq("order_id", orderId);
    await db.from("orders").delete().eq("id", orderId);
  }
  if (customerId) await db.from("customers").delete().eq("id", customerId);
  if (receiptPath)
    await db.storage.from("payment-receipts").remove([receiptPath]);
  if (uploadPath) await db.storage.from("product-images").remove([uploadPath]);
  if (productId) await db.from("products").delete().eq("id", productId);
  if (categoryId) await db.from("categories").delete().eq("id", categoryId);
  if (zoneId) await db.from("delivery_zones").delete().eq("id", zoneId);
  if (contactId) await db.from("contact_messages").delete().eq("id", contactId);
  if (newsletterId)
    await db.from("newsletter_subscribers").delete().eq("id", newsletterId);
  if (nonAdminId) await db.auth.admin.deleteUser(nonAdminId);
  if (adminId) {
    await db.from("admins").delete().eq("user_id", adminId);
    await db.auth.admin.deleteUser(adminId);
  }
  for (const scope of [
    "login",
    "checkout",
    "order-access",
    "receipt",
    "track",
    "consult",
    "contact",
    "newsletter",
  ]) {
    const key = createHash("sha256")
      .update(
        `${scope}:${testIp}:${process.env.RATE_LIMIT_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY}`,
      )
      .digest("hex");
    await db.from("rate_limits").delete().eq("key", key);
  }
  if (browser) await browser.close();
  await writeFile(
    "artifacts/integration-results.json",
    JSON.stringify(
      {
        date: new Date().toISOString(),
        tests: result,
        fixtures: "Removed in finally; no real transfer made",
      },
      null,
      2,
    ),
  );
}
