// Run with node tests/support-ui.cjs [origin].
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

async function checkSupport() {
  const browser = await chromium.launch({ executablePath: process.env.PV_TEST_BROWSER_PATH });
  try {
    const baseURL = process.argv[2] || "http://localhost:3000";
    const page = await browser.newPage({ baseURL, reducedMotion: "reduce", viewport: { width: 1684, height: 1345 } });
    await page.goto("/support/?market=US", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    const hero = page.locator(".pv-support-hero");
    const shortcuts = hero.getByRole("navigation", { name: "Quick links" });
    const faq = page.locator("#support-results");
    const heading = faq.locator(".pv-faq-heading");
    const answers = faq.locator(".pv-faq-answers");
    assert.equal(await hero.locator("h1").innerText(), "Support");
    assert.equal(await shortcuts.getByRole("link").count(), 6);
    assert.equal(await answers.locator("summary").count(), 7);
    // The old hero measured 625px at this viewport.
    assert.ok(Math.abs((await hero.boundingBox()).height / 625 - 0.7) < 0.01);
    assert.equal(await heading.getByRole("link").getAttribute("href"), await shortcuts.getByText("Online inquiry").getAttribute("href"));
    for (const width of [1684, 1024, 761, 760, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const left = await heading.boundingBox();
      const right = await answers.boundingBox();
      assert.ok(width > 760 ? left.x + left.width <= right.x : left.y + left.height <= right.y);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    for (const id of ["installation", "service", "recycling"]) {
      await shortcuts.locator(`a[href="#${id}"]`).click();
      const answer = answers.locator(`#${id}`);
      await answer.locator("p").waitFor();
      assert.equal(new URL(page.url()).hash, "#" + id);
      await answer.locator("summary").press("Enter");
      await answer.locator("p").waitFor({ state: "hidden" });
    }
    const search = hero.getByRole("searchbox");
    await search.fill("PLUS");
    await answers.getByText("Which modules does PLUS support?").waitFor();
    assert.ok(await answers.locator("details[open]").count() > 0);
    assert.equal(await shortcuts.count(), 0);
    await search.fill("nonexistent-search-term");
    await answers.getByText(/No results/).waitFor();
    await search.clear();
    await shortcuts.waitFor();
    assert.equal(await answers.locator("summary").count(), 7);
    await page.goto("/ja/support/?market=JP", { waitUntil: "domcontentloaded" });
    assert.equal(await hero.locator("h1").innerText(), "サポート");
    assert.equal(await hero.locator('a[href="#recycling"]').count(), 0);
    assert.equal(await answers.locator("summary").count(), 6);
    assert.match(await heading.getByRole("link").getAttribute("href"), /^\/ja\/pv-circulator\/\?market=JP&inquiry=1/);
  } finally {
    await browser.close();
  }
}

checkSupport().catch(error => { console.error(error); process.exitCode = 1; });
