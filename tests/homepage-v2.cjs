// Run against a local production build with node tests/homepage-v2.cjs
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const base = process.env.PV_TEST_ORIGIN || "http://localhost:3000";

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PV_TEST_BROWSER_PATH });
  try {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({ viewport: { width, height: width === 1440 ? 900 : 844 } });
      await page.goto(base + "/");
      await page.evaluate(() => document.fonts.ready);
      assert.deepEqual(await page.locator("main > section").evaluateAll(nodes => nodes.map(n => n.id)),
        ["mission", "technology", "economics", "easycycle", "operating"]);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      assert.ok(await page.locator('header a[href="/recycling/"]').count());
      assert.deepEqual(await page.locator("#work a").evaluateAll(nodes => nodes.map(n => n.pathname)),
        ["/recycling/", "/pv-circulator/", "/investors/"]);
      for (const id of ["technology", "economics", "easycycle", "operating"]) {
        const copy = await page.locator("#" + id + " .hn-copy").boundingBox();
        const visual = await page.locator("#" + id + " .hn-visual").boundingBox();
        if (width === 390) assert.ok(visual.y >= copy.y + copy.height - 1);
        else assert.equal(visual.x, width * 0.4);
      }
      const text = await page.locator("body").innerText();
      assert.doesNotMatch(text, /TSGC|鴻躉|東建安|道易|valuation|\bIRR\b|Haris|Inox|SDG&E/i);
      assert.ok(text.includes("180,336"));
      assert.equal(await page.locator("#mission .hn-lede").innerText(),
        "Our mission is to turn end-of-life solar panels into the resources for the next generation of renewable energy, without environmental impact and with real economic incentive.");
      assert.equal(await page.locator("#technology .hn-metrics dt").count(), 6);
      assert.equal(await page.locator("#easycycle a").getAttribute("href"), "/easycycle/");
      assert.equal(await page.locator("#operating #work a").count(), 3);
      await page.getByRole("link", { name: "For Investors" }).click();
      await page.locator('a[href^="mailto:investor@pvcirconomy.com"]').waitFor({timeout:5000});
      await page.close();
    }
    const page = await browser.newPage();
    for (const suffix of ["?market=US#pricing", "#delivery", "#faq"]) {
      await page.goto(base + "/" + suffix);
      await page.waitForURL(base + "/recycling/" + suffix, {timeout:5000});
    }
    for (const path of ["/services/", "/recycling-estimate/", "/pv-circulator/"]) {
      const response = await page.goto(base + path);
      assert.equal(response.status(), 200);
      if (path === "/services/") assert.equal(page.url(), base + "/recycling/?market=US#pricing");
    }
    console.log("Homepage layout, public copy, investor email and service routes passed.");
  } finally {
    await browser.close();
  }
})();
