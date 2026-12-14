// Run against a local server with node tests/investor-scale-ui.cjs [origin].
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

async function checkInvestorPage() {
  const browser = await chromium.launch({ executablePath: process.env.PV_TEST_BROWSER_PATH });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const url = new URL("/investor/#scale", process.argv[2] || "http://localhost:3000");
    await page.goto(url.href, { waitUntil: "domcontentloaded" });
    const section = page.locator("#scale");
    const chart = section.locator("figure");
    const target = "US$10 million";
    const rationale = await section.locator("p").last().innerText();
    assert.ok(rationale.includes(target + " to deploy 10 PV Circulator lines across the United States and Europe"));
    assert.equal(await chart.getByText(target, { exact: true }).count(), 1);
    assert.equal(await chart.getByText("10 lines", { exact: true }).count(), 1);
    await chart.locator("img").evaluate(image => image.decode());

    const example = chart.locator("summary").first();
    const results = chart.locator("[aria-live]");
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await example.click();
      await results.waitFor();
      for (const [lines, supply, orders] of [["9", "191.25 t", "1"], ["10", "212.5 t", "2"]]) {
        const choice = chart.getByRole("button", { name: lines, exact: true });
        await choice.click();
        await choice.and(chart.locator('[aria-pressed="true"]')).waitFor();
        assert.deepEqual(await results.locator(":scope > div").first().locator("b").allTextContents(), [lines, supply, orders]);
        assert.equal(await section.evaluate(s => s.scrollWidth > s.clientWidth + 1), false);
      }
      await example.click();
    }

    const player = page.locator("#deployable video");
    const scrubber = page.getByRole("slider", { name: "Video position" });
    assert.equal(await scrubber.getAttribute("max"), "20");
    if (await player.evaluate(v => v.canPlayType('video/mp4; codecs="avc1.640028"'))) {
      await player.evaluate(v => { v.preload = "metadata"; });
      await page.waitForFunction(() => document.querySelector("#deployable video").readyState >= 1);
      assert.equal(await player.evaluate(v => v.duration), 20);
    }

    await section.getByRole("link", { name: /Request investor materials/ }).click();
    await page.waitForURL("**/investor/#inquiry", { waitUntil: "domcontentloaded" });
    await page.locator("#inquiry form").waitFor();
    console.log("Investor page passed funding, order capacity, film duration and inquiry checks.");
  } finally {
    await browser.close();
  }
}

checkInvestorPage().catch(error => { console.error(error); process.exitCode = 1; });
