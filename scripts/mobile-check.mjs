import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
try {
  await page.goto("http://localhost:3000");
  await page.getByLabel("Open navigation").click();
  await page
    .locator(".mobile-panel")
    .getByRole("link", { name: "Shop", exact: true })
    .click();
  await page.waitForURL("**/shop");
  assert.equal(await page.locator(".mobile-panel").count(), 0);
  console.log("PASS Mobile sliding menu navigation");
  await page
    .getByRole("button", { name: "Search products", exact: true })
    .click();
  await page.getByLabel("Search skincare", { exact: true }).fill("cleanser");
  await page
    .locator(".search-panel")
    .getByRole("button", { name: "Search", exact: true })
    .click();
  await page.waitForURL("**/shop?q=cleanser");
  console.log("PASS Product search overlay and navigation");
  await page.goto("http://localhost:3000/quiz");
  await page.getByRole("button", { name: "Skip quiz", exact: true }).click();
  await page
    .getByText("We don’t have enough verified catalogue information", {
      exact: false,
    })
    .waitFor();
  console.log("PASS Quiz skip and honest empty-catalogue results");
  await page.goto("http://localhost:3000/consultant");
  await page.getByText("AI connection pending", { exact: false }).waitFor();
  const handoff = page.locator(".human-handoff");
  assert.ok(
    (await handoff.getAttribute("href")).startsWith(
      "https://wa.me/2349097262822?text=",
    ),
  );
  console.log("PASS AI setup disclosure and correct WhatsApp handoff");
  await page.goto("http://localhost:3000");
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    console.log("PASS Homepage layout at " + width + "px");
  }
  const nf = await page.goto("http://localhost:3000/this-page-does-not-exist");
  assert.equal(nf.status(), 404);
  console.log("PASS Custom 404 status");
  assert.equal(errors.length, 0, errors.join("\n"));
  await writeFile(
    "artifacts/mobile-results.json",
    JSON.stringify(
      {
        testedWidths: [360, 390, 768, 1024, 1440],
        mobileMenu: true,
        searchOverlay: true,
        quizSkip: true,
        aiDisclosure: true,
        whatsapp: true,
        custom404: true,
        errors,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
