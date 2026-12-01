import { chromium } from "@playwright/test";
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
page.on("pageerror", (e) => console.error("BROWSER ERROR", e.message));
await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
await page.screenshot({ path: "artifacts/home-desktop.png", fullPage: true });
console.log(
  "desktop title",
  await page.title(),
  "overflow",
  await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
);
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: "artifacts/home-mobile.png", fullPage: true });
console.log(
  "mobile overflow",
  await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
);
for (const route of [
  "/shop",
  "/categories",
  "/about",
  "/journal",
  "/contact",
  "/cart",
  "/checkout",
  "/order-confirmation",
  "/track",
  "/consultant",
  "/quiz",
  "/privacy",
  "/terms",
  "/admin",
  "/collection-preview/0",
]) {
  const r = await page.goto("http://localhost:3000" + route, {
    waitUntil: "networkidle",
  });
  console.log(
    route,
    r.status(),
    await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      images: [...document.images].every(
        (i) => i.complete && i.naturalWidth > 0,
      ),
    })),
  );
}
await browser.close();
