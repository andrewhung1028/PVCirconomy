const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { chromium } = require("playwright");

const paths = ["zh", "ja"].map(lang => join(__dirname, "../lib/i18n/narrative-" + lang + ".json"));
const [zh, ja] = paths.map(path => JSON.parse(readFileSync(path, "utf8")));
const slots = text => (text.match(/\{\d+\}/g) || []).sort();
assert.deepEqual(Object.keys(zh).sort(), Object.keys(ja).sort());
for (const dictionary of [zh, ja]) {
  for (const [message, translation] of Object.entries(dictionary)) {
    assert.ok(translation.trim(), message);
    assert.deepEqual(slots(translation), slots(message), message);
  }
}

async function verify(origin) {
  const browser = await chromium.launch({ executablePath: process.env.PV_TEST_BROWSER_PATH });
  try {
    const errors = [];
    let reference;
    for (const prefix of ["", "/zh", "/ja"]) {
      const page = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 1440, height: 940 } });
      page.on("pageerror", error => errors.push(error.message));
      await page.route("**/*", route => ["media", "image"].includes(route.request().resourceType()) ? route.abort() : route.continue());
      for (const path of ["/", "/solutions/?market=US", "/investor/"]) {
        const response = await page.goto(origin + prefix + path, { waitUntil: "domcontentloaded" });
        assert.equal(response.status(), 200);
        assert.equal(new URL(page.url()).pathname, prefix + path.split("?")[0]);
        await page.locator("main").first().waitFor();
        if (prefix) assert.ok(await page.locator("main").first().evaluate(el => el.closest("[lang]").lang.startsWith(location.pathname.slice(1, 3))));
        for (const width of [390, 1742]) {
          await page.setViewportSize({width, height: 940});
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, page.url());
        }
        if (path === "/") assert.equal(await page.locator("#operating .hn-links a").getAttribute("href"), prefix + "/investor/");
      }
      assert.equal(await page.locator("main > article").count(), 13);
      const company = page.locator("#company-revenue");
      assert.equal(await company.locator(".hn-metrics dd").innerText(), "23×");
      assert.match(await company.locator(".hn-metrics + p strong").innerText(), /PV Circonomy/);
      assert.match(await company.innerText(), /99%/);
      assert.match(await page.locator("#economics").innerText(), /95%/);
      assert.equal(await company.locator("input[type=number]").count(), 5);
      const annual = await company.locator("[aria-live] strong").innerText();
      await company.locator("figure button").nth(1).click();
      const cumulative = await company.locator("[aria-live] strong").innerText();
      assert.notEqual(annual, cumulative);
      const materialValues = await company.locator("tbody td:last-child, tfoot td:last-child").allTextContents();
      assert.equal(materialValues.length, 5);
      const data = {annual, cumulative, materialValues};
      reference ??= data;
      assert.deepEqual(data, reference);
      await page.locator("#competitive-advantage button").nth(2).click();
      assert.match(await page.locator("#network-detail").innerText(), /23/);
      assert.equal(await page.locator("#inquiry select option").nth(1).getAttribute("value"), "Strategic partner");
      assert.equal(await page.locator("#inquiry input[name=consent]").count(), 1);
      await page.close();
    }
    assert.deepEqual(errors, []);
    console.log("Three locales passed navigation, display, revenue, interaction and form checks.");
  } finally {
    await browser.close();
  }
}
if (process.argv[2]) verify(process.argv[2]).catch(error => {console.error(error);process.exitCode = 1;});
