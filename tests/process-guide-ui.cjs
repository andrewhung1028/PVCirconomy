// Run against the local build with node tests/process-guide-ui.cjs [origin].
const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const { PDFDocument } = require("pdf-lib");
const { chromium } = require("playwright");

async function checkGuide() {
  const browser = await chromium.launch({ executablePath: process.env.PV_TEST_BROWSER_PATH });
  const baseURL = process.argv[2] || "http://localhost:3000";
  try {
    for (const [prefix, locale, term, market] of [
      ["/zh", "zh-TW", "場地規劃", "EU"], ["/ja", "ja-JP", "工程", "JP"], ["", "en-US", "process flow", "US"],
    ]) {
      const page = await browser.newPage({ baseURL, locale, reducedMotion: "reduce" });
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      const support = prefix + "/support/";
      const reader = support + "pv-circulator-process/?market=" + market;
      const file = "PV-Circulator-Process-" + locale + ".pdf";
      const pdf = "/documents/" + file;
      await page.goto(support + "?market=" + market);
      const link = page.locator('main a[download]');
      assert.equal(await link.getAttribute("href"), pdf);
      const [download] = await Promise.all([page.waitForEvent("download"), link.click()]);
      assert.equal(download.suggestedFilename(), file);
      const bytes = await readFile(await download.path());
      assert.ok(bytes.equals(await readFile("public" + pdf)));
      const sheets = (await PDFDocument.load(bytes)).getPages();
      assert.deepEqual(sheets.map(sheet => sheet.getWidth() > sheet.getHeight()), [true, false, false]);
      const search = page.getByRole("searchbox");
      await search.fill("unrelated-query");
      await link.waitFor({ state: "detached" });
      await search.fill(term);
      await page.locator('#support-results a[download]').waitFor();
      await page.locator('#support-results a[href="' + reader + '"]').last().click();
      await page.waitForURL(reader);
      await page.locator("#standard").waitFor({ state: "attached" });
      const chart = page.locator("#chart-view");
      assert.equal(await chart.locator("svg").getAttribute("viewBox"), "100 90 1730 976");
      assert.equal(await chart.locator("path").count(), 101);
      assert.doesNotMatch(await chart.textContent(), /appendix|internal|[μµ]m|TBC|H2 concept/i);
      await page.locator("#flow summary").click();
      await page.locator("#flow ol").waitFor();
      assert.equal(await page.locator("#flow ol li").count(), 3);
      await page.locator("#flow summary").click();
      assert.equal(await page.locator("#site-planning tbody tr").count(), 4);
      const premium = page.locator("#site-planning tbody tr").filter({ hasText: "Premium" });
      assert.match(await premium.textContent(), /20\.1 × 1\.883 × 2\.12 m/);
      assert.match(await premium.textContent(), /23\.1 × 4\.883 m/);
      assert.deepEqual(await premium.locator("td").allTextContents().then(items => items.slice(-2)), ["100 kW", "400 L/min"]);
      assert.match(await page.locator("#plus dl").textContent(), />90%/);
      assert.match(await page.locator("#standard dl").textContent(), />99%/);
      assert.deepEqual(await page.locator("#flow a").evaluateAll(links => links.map(a => a.hash)), ["#standard", "#plus"]);
      assert.deepEqual(await link.evaluateAll(links => links.map(a => a.pathname)), [pdf, pdf]);
      assert.equal(await page.locator('main nav a').first().getAttribute('href'), support + "?market=" + market);
      await page.locator('[aria-controls="pv-region-panel"]').click();
      const languages = page.locator("#pv-region-panel a[hreflang]");
      assert.equal(await languages.count(), 3);
      for (const url of await languages.evaluateAll(links => links.map(a => a.href))) {
        assert.ok(new URL(url).pathname.endsWith("/support/pv-circulator-process/"));
        assert.equal(new URL(url).searchParams.get("market"), market);
      }
      await page.keyboard.press("Escape");
      await page.evaluate(() => document.fonts.ready);
      for (const width of [1440, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 860 });
        const overflow = await page.evaluate(() => [...document.querySelectorAll("main article, #flow, #flow a, #site-planning figure, main table, main tbody tr, main td, main tbody th, main nav")]
          .filter(el => el.getBoundingClientRect().right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1)
          .map(el => el.tagName));
        assert.deepEqual(overflow, [], locale + " " + width + " " + overflow);
        assert.ok(await page.locator("article svg text").evaluateAll(labels => labels.every(el => {
          const { x, y, width, height } = el.getBBox();
          const box = el.ownerSVGElement.viewBox.baseVal;
          return x >= box.x && y >= box.y && x + width <= box.x + box.width && y + height <= box.y + box.height;
        })));
        if (width === 390) {
          const zoom = page.locator('#flow input[aria-controls="chart-view"]');
          await zoom.check();
          assert.ok(await chart.evaluate(el => {
            el.scrollLeft = el.scrollWidth;
            el.scrollTop = el.scrollHeight;
            return el.scrollLeft > 0 && el.scrollTop > 0;
          }));
          await zoom.uncheck();
          assert.ok(await chart.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
        }
      }
      await page.locator('#flow a[href="#plus"]').first().click();
      await page.waitForURL(reader + "#plus");
      await page.waitForFunction(() => document.querySelector("#plus").getBoundingClientRect().top < innerHeight);
      assert.deepEqual(errors, []);
      await page.close();
      console.log(locale, "Support, reading, route links and PDF passed");
    }
  } finally {
    await browser.close();
  }
}

checkGuide().catch(error => { console.error(error); process.exitCode = 1; });
