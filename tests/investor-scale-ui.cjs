// Run against a local server with node tests/investor-scale-ui.cjs [origin].
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

async function checkInvestorPage() {
  const browser = await chromium.launch({ executablePath: process.env.PV_TEST_BROWSER_PATH });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const url = new URL("/investor/#scale", process.argv[2] || "http://localhost:3000");
    await page.goto(url.href, { waitUntil: "domcontentloaded" });
    const chapters = await page.locator("main > article").evaluateAll(sections => sections.map(section => section.id));
    assert.equal(chapters.length, 17);
    assert.deepEqual(chapters.slice(0, 4), ["overview", "profile", "roadmap", "opportunity"]);
    assert.deepEqual(chapters.slice(10, 12), ["economics", "offtake"]);
    assert.deepEqual(chapters.slice(14), ["scale", "mission", "inquiry"]);
    assert.equal(await page.locator("#overview h1").innerText(), "One equipment sale can lead to years of material supply.");
    assert.match(await page.locator("#overview").innerText(), /raising US\$10 million/);
    assert.equal(await page.locator('#overview a[href="#inquiry"]').count(), 1);
    assert.match(await page.locator("#profile").innerText(), /Who pays whom/);
    const directions = await page.locator("#profile figure i").evaluateAll(arrows =>
      arrows.map(arrow => new DOMMatrix(getComputedStyle(arrow).transform).a));
    assert.deepEqual(directions, [1, 1, -1, 1]);
    assert.match(await page.locator("#roadmap").innerText(), /California and Taiwan/);
    assert.match(await page.locator("#roadmap").innerText(), /build-operate-transfer/);
    assert.match(await page.locator("#economics").innerText(), /equipment buyer’s project/);
    assert.deepEqual(await page.locator("#offtake dt span").allTextContents(), ["+", "−", "−", "−", "="]);
    assert.match(await page.locator("#offtake figure").innerText(), /Gross profit per shipment/);
    assert.equal(await page.locator('#inquiry a[href="/solutions/inquiry/?topic=offtake"]').count(), 1);
    const section = page.locator("#scale");
    const chart = section.locator("figure");
    assert.equal(await section.locator("h2").innerText(), "Why raise capital now?");
    const funding = section.locator("h2 + p");
    assert.equal(await funding.locator("strong").innerText(), "We’re raising US$10 million to expand our recycling network.");
    const copy = await funding.innerText();
    assert.ok(copy.includes("deploy 10 PV Circulator lines, starting in the United States, Australia, and Japan."));
    assert.ok(copy.includes("100 MW per line") && copy.includes("1 GW of retired panels a year"));
    assert.doesNotMatch(await section.textContent(), /\bEVA\b|Fundraising target|212\.5/);
    assert.doesNotMatch(await chart.textContent(), /Planned across|Recycled aluminum|88\.4 million/);
    assert.match(await chart.innerText(), /Estimated one-time equipment sales for 10 lines\s*US\$10 million/);
    const value = chart.locator("details");
    const summary = value.locator("summary");
    assert.match(await summary.innerText(), /Estimated annual material offtake value\s*US\$67\.8 million/);
    assert.equal(await chart.locator("ol li").count(), 6);
    await chart.locator("img").evaluate(image => image.decode());

    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      const markets = page.getByRole("group", { name: "Market opportunity" });
      await markets.getByText("Projected retirements").click();
      await page.locator('#opportunity [aria-label="Show or hide markets"]').waitFor();
      await markets.getByText("Installed material value").click();
      await page.locator('#opportunity [aria-label="Select a solar market"]').waitFor();
      await page.locator('#economics button[aria-controls="ebitda-by-fee"]').click();
      await page.locator("#ebitda-by-fee").waitFor();
      await page.locator('#economics button[aria-controls="gross-revenue"]').click();
      await page.locator("#gross-revenue").waitFor();
      const terms = page.locator("#offtake figure summary");
      await terms.click();
      await page.locator("#aggregation").waitFor();
      await terms.click();
      await summary.focus();
      await page.keyboard.press("Enter");
      await value.locator("table").waitFor();
      const rows = await value.locator("tbody td:last-child").allTextContents();
      assert.deepEqual(rows, ["$53,378,000", "$7,019,000", "$4,389,000", "$2,993,000"]);
      assert.equal(await value.locator("tfoot td").innerText(), "$67,779,000");
      assert.equal(await value.locator('a[href="#economics"]').count(), 1);
      assert.equal(await value.locator('a[href="#offtake"]').count(), 1);
      assert.match(await page.locator("#gross-revenue tbody").textContent(), /Recycled aluminum/);
      assert.equal(await section.evaluate(s => s.scrollWidth > s.clientWidth + 1), false);
      await summary.click();
    }

    const player = page.locator("#deployable video");
    const scrubber = page.getByRole("slider", { name: "Video position" });
    assert.equal(await scrubber.getAttribute("max"), "19");
    if (await player.evaluate(v => v.canPlayType('video/mp4; codecs="avc1.640028"'))) {
      await player.evaluate(v => { v.preload = "metadata"; });
      await page.waitForFunction(() => document.querySelector("#deployable video").readyState >= 1);
      assert.equal(await player.evaluate(v => v.duration), 19);
    }

    await section.getByRole("link", { name: /Request investor materials/ }).click();
    await page.waitForURL("**/investor/#inquiry", { waitUntil: "domcontentloaded" });
    await page.locator("#inquiry form").waitFor();
    console.log("Investor page passed chapter order, cash flows, market views, economics, funding, film and inquiry checks.");
  } finally {
    await browser.close();
  }
}

checkInvestorPage().catch(error => { console.error(error); process.exitCode = 1; });
