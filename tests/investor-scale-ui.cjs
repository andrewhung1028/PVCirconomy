// Run against a local server with node tests/investor-scale-ui.cjs [origin].
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

async function checkInvestorPage() {
  const browser = await chromium.launch({ executablePath: process.env.PV_TEST_BROWSER_PATH });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const url = new URL("/investor/#scale", process.argv[2] || "http://localhost:3000");
    await page.goto(url.href, { waitUntil: "load", timeout: 60000 });
    const chapters = await page.locator("main > article").evaluateAll(sections => sections.map(section => section.id));
    assert.deepEqual(chapters, [
      "overview", "roadmap", "profile", "offtake", "opportunity", "regulatory-drivers",
      "platform", "competitive-advantage", "economics", "company-revenue", "scale", "mission", "inquiry",
    ]);
    assert.deepEqual(await page.locator("#overview dt").allTextContents(), ["California", "Taiwan", "Texas", "Australia"]);
    assert.match(await page.locator("#overview dt", { hasText: "Taiwan" }).locator("+ dd").innerText(), /Operating\s+PV Circulator \(HaaS\)/);
    assert.equal(await page.locator("#overview img").getAttribute("src"), "/images/easycycle-menifee.webp");
    assert.equal(await page.locator("#overview > div > small").innerText(), "INVESTMENT OVERVIEW");
    const australiaOverview = page.locator("#overview dt", { hasText: "Australia" }).locator("+ dd");
    assert.match(await australiaOverview.innerText(), /CRC-P Round 17 · QUAD\s+2027 rollout planned/);
    assert.equal(await australiaOverview.locator("a").count(), 0);
    const australia = page.locator("#roadmap dl > div").filter({has: page.getByText("Australia", {exact: true})});
    const projects = australia.locator("dd");
    assert.deepEqual(await projects.locator("b").allTextContents(), ["QUAD.", "CRC-P Round 17."]);
    assert.match(await projects.first().innerText(), /2027.*deploy PV Circulator in Australia.*solar panel recycling capacity/);
    assert.equal(await projects.first().getAttribute("data-deployed"), "false");
    assert.doesNotMatch(await projects.first().innerText(), /A\$|alloys/);
    assert.match(await projects.last().innerText(), /aluminium-silicon alloys.*A\$3 million/);
    assert.equal(await page.locator("#roadmap [aria-hidden=true] span").filter({hasText: "Australia"}).count(), 1);
    const project = page.locator('#roadmap a[href^="https://business.gov.au/"][href$="#round-17"]');
    assert.equal(await project.innerText(), "From Panels to Products: Aluminium-Silicon Alloys from PV Waste");
    const roadmap = await page.locator("#roadmap").innerText();
    assert.match(roadmap, /Quad Clean Energy Supply Chain Diversification Program.*deploy PV Circulator in Australia in 2027/);
    assert.match(roadmap, /2027.*reuse recovered materials.*manufacture PV Circulator/);
    assert.match(roadmap, /Second Life Solar leads .*cell powder recovered by PV Circulator/);
    assert.match(roadmap, /RMIT University and Rio Tinto are among the eight partners/);
    assert.ok(roadmap.includes("Australian Government awarded A$3 million to the A$7.6 million project"));
    assert.match(roadmap, /July 2025–June 2028/);
    const quad = page.locator('#roadmap a[href="https://business.gov.au/grants-and-programs/quad-clean-energy-supply-chain-diversification-program"]');
    assert.equal(await quad.innerText(), "Quad Clean Energy Supply Chain Diversification Program");
    assert.doesNotMatch(await page.locator("main").textContent(), /CSCI/i);
    assert.equal(await page.locator("#overview h1").innerText(), "One equipment sale can lead to years of material supply.");
    assert.match(await page.locator("#overview").innerText(), /raising US\$10 million/);
    assert.equal(await page.locator('#overview a[href="#inquiry"]').count(), 1);
    assert.equal(await page.locator('#overview a[href="#offtake"]').count(), 0);
    assert.match(await page.locator("#profile").innerText(), /Who pays whom/);
    assert.match(await page.locator("#activity-panel-0").innerText(), /fulfill a refiner’s request/);
    assert.equal(await page.locator('#profile a[href="#offtake"]').count(), 0);
    const directions = await page.locator("#profile figure i").evaluateAll(arrows =>
      arrows.map(arrow => new DOMMatrix(getComputedStyle(arrow).transform).a));
    assert.deepEqual(directions, [1, 1, -1, 1, 1]);
    const manufacturer = page.locator("#profile figure [data-active]").filter({ hasText: "Manufacturer" });
    assert.deepEqual(await manufacturer.locator("b").allTextContents(), ["Manufacturer", "PV Circonomy"]);
    assert.match(await manufacturer.innerText(), /PCR EVA, other recycled plastics, silicon or silver/);
    assert.match(await page.locator("#roadmap").innerText(), /California and Taiwan/);
    const taiwan = page.locator("#roadmap dt", { hasText: "Taiwan" }).locator("~ dd");
    assert.deepEqual(await taiwan.locator("b").allTextContents(), ["Operating.", "Miaoli · Planned."]);
    assert.equal(await taiwan.first().getAttribute("data-deployed"), "true");
    assert.match(await taiwan.first().innerText(), /PV Circulator operates under a hardware-as-a-service \(HaaS\) model/);
    assert.equal(await taiwan.last().getAttribute("data-deployed"), "false");
    assert.match(await taiwan.last().innerText(), /government build-operate-transfer \(BOT\) project.*hydrogen from recovered silicon in late 2027/);
    assert.match(await page.locator("#economics").innerText(), /equipment buyer’s project/);
    assert.deepEqual(await page.locator("#offtake [role=tabpanel]:visible dt span").allTextContents(), ["+", "−", "−", "−", "="]);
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
    const expansion = await section.locator(":scope > div").first().innerText();
    const permitTime = section.getByText("6–12 months", { exact: true });
    assert.equal(await permitTime.count(), 1);
    assert.equal(await section.locator(".hn-metrics dt").innerText(), "Estimated time for recycling permit approval");
    assert.match(expansion, /Most countries require a permit to recycle solar panels/);
    assert.match(expansion, /supply PV Circulator lines to selected recyclers and help them apply early/);
    assert.match(expansion, /Repeat orders .*attract more recyclers to PV Circulator/);
    assert.doesNotMatch(await section.textContent(), /\bEVA\b|Fundraising target|212\.5/);
    assert.doesNotMatch(await chart.textContent(), /Planned across|Recycled aluminum|88\.4 million/);
    assert.match(await chart.innerText(), /Capital sought for expansion\s*US\$10 million/);
    assert.match(await chart.innerText(), /Estimated one-time equipment sales for 10 lines\s*US\$10 million/);
    const value = chart.locator("details");
    const summary = value.locator("summary");
    assert.match(await summary.innerText(), /Annual gross material value at full capacity\s*US\$\d+\.\d million/);
    assert.deepEqual(await chart.locator("dt").allTextContents(), ["12 months", "24 months", "36 months"]);
    const missingHeadings = await page.locator("main details").evaluateAll(disclosures =>
      disclosures.filter(box => !Array.from(box.querySelectorAll("small + :is(h2,h3,h4)")).some(heading =>
        heading.closest("details") === box && heading.textContent.trim() && heading.previousElementSibling.textContent.trim()
      )).map(box => box.querySelector("summary").textContent));
    assert.deepEqual(missingHeadings, [], "Every disclosure needs its own eyebrow and heading");
    assert.equal(await page.locator("#roadmap").getByText("See deployment status →").count(), 0);
    const advantage = page.locator("#competitive-advantage");
    const cycle = advantage.locator('[role="group"]');
    assert.equal(await advantage.locator("small").innerText(), "COMPETITIVE ADVANTAGE");
    assert.equal(await advantage.locator("small button").count(), 0);
    assert.deepEqual(await advantage.locator("p:not(:last-of-type) strong").allTextContents(), ["PV Circulator", "Material Upcycling", "EasyCycle"]);
    const closing = advantage.locator("p:last-of-type");
    assert.deepEqual(await closing.locator("strong").allTextContents(), [
      "A competitor can copy a machine. It cannot copy the network.",
      "Each line we install adds supply, data and returns that a newcomer would have to rebuild site by site. The network compounds; a single machine does not.",
    ]);
    const accent = element => getComputedStyle(element).borderLeft;
    assert.equal(await closing.evaluate(accent), await funding.evaluate(accent));
    const details = advantage.locator("#network-detail");
    const evidence = ["40 m²", "guaranteed offtake", "23×", "every source batch", "contained silver", "again at 01"];
    const stages = cycle.locator("button");
    assert.equal(await stages.count(), 6);
    const visitPhoto = page.locator("#mission figure a img");
    assert.equal(await visitPhoto.getAttribute("src"), "/images/cfee-taiwan-visit.jpg");
    assert.equal(await page.locator("#mission figure a").getAttribute("href"), await visitPhoto.getAttribute("src"));
    assert.match(await visitPhoto.getAttribute("alt"), /CFEE.*Taiwan/);
    const leaders = page.locator("#mission #people dl");
    assert.deepEqual(await leaders.locator("dt").allTextContents(), ["Dr. Yaw-Shyan Fu", "Andrew Hung", "Terry Ko"]);
    assert.deepEqual(await leaders.locator("dd").allTextContents(), [
      "Founder · Professor at National University of Tainan",
      "Co-founder and CEO of TSGC and PV Circonomy",
      "Chief Operating Officer, TSGC and PV Circonomy",
    ]);
    assert.equal(await leaders.locator("a").getAttribute("href"), "https://humeco.nutn.edu.tw/teacherfulltime_view.aspx?item=20261013163254647");

    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      assert.equal(await visitPhoto.evaluate(el => getComputedStyle(el).objectFit), "contain");
      const typography = element => {
        const style = getComputedStyle(element);
        return [style.fontSize, style.fontWeight, style.lineHeight, style.letterSpacing];
      };
      for (const tag of ["dt", "dd"]) {
        assert.deepEqual(await section.locator(`.hn-metrics ${tag}`).evaluate(typography),
          await page.locator(`#platform .hn-metrics ${tag}`).first().evaluate(typography));
      }
      const ringSize = await cycle.evaluate(ring => {
        const bounds = ring.getBoundingClientRect();
        return {width: bounds.width, height: bounds.height, figure: ring.parentElement.clientWidth};
      });
      assert.equal(ringSize.width, ringSize.height);
      assert.ok(Math.abs(ringSize.width - Math.min(0.47 * ringSize.figure, 0.46 * 900) * 1.25) < 1);
      const timing = page.locator("#regulatory-drivers > div:first-child > details");
      await timing.locator("summary").click();
      const sizes = await timing.locator("svg text").evaluateAll(labels =>
        labels.map(label => Math.round(parseFloat(getComputedStyle(label).fontSize) * label.getScreenCTM().a)));
      assert.deepEqual(sizes, Array(7).fill(12));
      await timing.locator("summary").click();
      const activities = page.locator("#profile [role=tab]");
      await activities.nth(1).click();
      await page.locator("#activity-panel-1").waitFor({ state: "visible" });
      assert.match(await page.locator("#profile [role=tabpanel]:visible").innerText(), /buys a PV Circulator/);
      assert.equal(await page.locator('#profile [data-active="true"]').count(), 1);
      await page.keyboard.press("ArrowRight");
      assert.match(await page.locator("#profile [role=tabpanel]:visible").innerText(), /Menifee/);
      await page.keyboard.press("Home");
      assert.equal(await page.locator('#profile [data-active="true"]').count(), 3);
      assert.equal(await manufacturer.getAttribute("data-active"), "true");
      assert.match(await page.locator("#activity-panel-0").innerText(), /Manufacturers can also buy refined recycled materials/);
      const annual = page.getByRole("tab", { name: "Per line per year" });
      await annual.click();
      assert.match(await page.locator("#offtake h2").innerText(), /one line/);
      assert.match(await page.locator("#offtake [role=tabpanel]:visible").innerText(), /Annual cell powder gross profit/);
      const terms = page.locator("#offtake figure summary");
      const samples = page.locator("#aggregation");
      await terms.click();
      await samples.scrollIntoViewIfNeeded();
      await samples.locator("img").evaluateAll(images => Promise.all(images.map(img => img.decode())));
      assert.deepEqual(await samples.locator("b").allTextContents(), ["EVA", "Backsheets", "Cell powder", "Glass"]);
      // The outer page can clip oversized material images without reporting overflow.
      const fits = () => samples.evaluate(grid => grid.scrollWidth <= grid.clientWidth + 1);
      assert.ok(await fits(), "Annual material comparison exceeds its column");
      const rowsOfPhotos = await samples.locator("img").evaluateAll(images =>
        new Set(images.map(img => img.parentElement.offsetTop)).size);
      assert.equal(rowsOfPhotos, width === 390 ? 2 : 1);
      await annual.focus();
      await page.keyboard.press("ArrowLeft");
      assert.match(await page.locator("#offtake h2").innerText(), /shipment/);
      assert.ok(await fits(), "Shipment material comparison exceeds its column");
      await terms.click();
      await samples.waitFor({ state: "hidden" });
      const distances = await cycle.evaluate(group => {
        const box = group.getBoundingClientRect();
        return Array.from(group.querySelectorAll("button"), step => {
          const rect = step.getBoundingClientRect();
          return Math.hypot(rect.x + rect.width / 2 - box.x - box.width / 2,
            rect.y + rect.height / 2 - box.y - box.height / 2);
        });
      });
      assert.ok(Math.min(...distances) > 0 && Math.max(...distances) - Math.min(...distances) < 1,
        "All six network steps should lie on the same circle");
      for (let i = 0; i < 6; i++) {
        await stages.nth(i).click();
        assert.equal(await details.locator("strong").textContent(), `0${i + 1} ${await stages.nth(i).locator("b").textContent()}`);
        assert.ok((await details.innerText()).replaceAll("\u00a0", " ").includes(evidence[i]));
        assert.equal(await stages.nth(i).getAttribute("aria-pressed"), "true");
      }
      const markets = page.getByRole("group", { name: "Market opportunity" });
      await markets.getByText("Projected retirements").click();
      await page.locator('#opportunity [aria-label="Show or hide markets"]').waitFor();
      await markets.getByText("Installed material value").click();
      await page.locator('#opportunity [aria-label="Select a solar market"]').waitFor();
      const background = element => getComputedStyle(element).backgroundColor;
      const foreground = element => getComputedStyle(element).color;
      const customer = page.locator("main > article#economics");
      assert.equal(await customer.evaluate(background), "rgb(255, 255, 255)");
      const ink = await customer.evaluate(foreground);
      assert.equal(ink, "rgb(21, 23, 25)");
      assert.equal(await customer.locator("#gross-revenue strong").evaluate(foreground), ink);
      assert.equal(await customer.locator("#gross-revenue tbody td:last-child").first().evaluate(foreground), ink);
      await page.locator('#economics button[aria-controls="ebitda-by-fee"]').click();
      await page.locator("#ebitda-by-fee").waitFor();
      assert.equal(await customer.locator('button[aria-pressed="true"]').evaluate(foreground), ink);
      assert.equal(await customer.locator("#ebitda-by-fee strong:visible").first().evaluate(foreground), ink);
      await page.locator('#economics button[aria-controls="gross-revenue"]').click();
      await page.locator("#gross-revenue").waitFor();
      const company = page.locator("main > article#company-revenue");
      assert.equal(await company.evaluate(background), "rgb(38, 42, 51)");
      assert.equal(await company.evaluate(foreground), "rgb(255, 255, 255)");
      assert.equal(await company.locator(":scope > div:first-child > small").innerText(), "PV CIRCONOMY REVENUE");
      assert.equal(await company.locator("h2").innerText(), "How does each new line add to revenue?");
      const chapterLabels = await page.locator("main > article > div:first-child > small:first-child").evaluateAll(
        labels => labels.map(label => getComputedStyle(label, "::before").content)
      );
      assert.equal(chapterLabels.length, chapters.length);
      assert.ok(chapterLabels.every(label => label.includes(" / " + chapters.length)));
      await company.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "start" }));
      assert.ok(await company.evaluate(el =>
        el.querySelector("small").getBoundingClientRect().top >= document.querySelector(".pv-header").getBoundingClientRect().bottom
      ), "The fixed header must clear the revenue section heading");
      const grade = company.locator("dl.hn-metrics");
      assert.equal(await grade.locator("dd").innerText(), "23×");
      for (const tag of ["dt", "dd"]) {
        assert.deepEqual(await grade.locator(tag).evaluate(typography), await section.locator(`.hn-metrics ${tag}`).evaluate(typography));
      }
      assert.match(await grade.innerText(), /1.408% vs. 0.0608%/);
      assert.match(await company.locator("dl.hn-metrics + p > strong").innerText(), /^PV Circonomy extracts the silver\./);
      const results = company.locator("[aria-live]");
      const columns = company.locator('button[aria-label^="Year "]');
      const fields = company.getByRole("spinbutton");
      const share = company.getByRole("slider");
      assert.deepEqual(await fields.evaluateAll(els => els.map(el => el.value)), Array(5).fill("10"));
      assert.equal(await share.inputValue(), "100");
      assert.match(await company.locator("figcaption").innerText(), /50 lines delivered to date, 40 supplying material/);
      assert.equal(await columns.count(), 5);
      assert.match(await columns.first().getAttribute("aria-label"), /10 lines delivered to date, 0 supplying material.*equipment \$10,000,000, materials \$0\./);
      assert.match(await columns.last().getAttribute("aria-label"), /50 lines delivered to date, 40 supplying material/);
      assert.deepEqual(await columns.locator("span:last-child").allInnerTexts(), [10, 20, 30, 40, 50].map(n => n + " total"));
      await columns.first().click();
      assert.equal(await results.locator("strong").innerText(), "US$10M");
      await columns.last().click();
      await company.getByRole("button", {name: "Cumulative"}).click();
      assert.match(await results.innerText(), /Total revenue through year 5/);
      assert.match(await results.innerText(), /Equipment \$50M/);
      await share.press("Home");
      assert.equal(await results.locator("strong").innerText(), "US$50M");
      await fields.first().fill("0");
      assert.equal(await columns.last().locator("span:last-child").innerText(), "40 total");
      assert.equal(await results.locator("strong").innerText(), "US$40M");
      await company.getByRole("button", {name: "Annual"}).click();
      await columns.first().click();
      assert.equal(await results.locator("strong").innerText(), "US$0");
      await company.getByRole("button", {name: "Reset"}).click();
      assert.equal(await share.inputValue(), "100");
      assert.equal(await fields.first().inputValue(), "10");
      await company.locator("summary").click();
      assert.equal(await company.evaluate(s => s.scrollWidth > s.clientWidth + 1), false);
      assert.equal(await company.locator("tbody th").first().innerText(), "99% Silver");
      const oneLine = await company.locator("tfoot td").textContent();
      await company.locator("summary").click();
      await summary.focus();
      await page.keyboard.press("Enter");
      await value.locator("table").waitFor();
      const rows = await value.locator("tbody td:last-child").allTextContents();
      const asNumber = str => Number(str.replace(/[$,]/g, ""));
      assert.deepEqual(await value.locator("tbody th").allTextContents(),
        ["99% Silver", "99% copper", "Glass pozzolan", "Metallurgical silicon"]);
      assert.deepEqual(await value.locator("tbody td:first-of-type").allTextContents(),
        ["28.5", "598.5", "43,890", "1,995.3"]);
      const spot = Number((await value.innerText()).match(/99% of \$(\d+\.\d+)/)[1]);
      assert.ok(Math.abs(asNumber(rows[0]) - 28500000 / 31.1034768 * spot * 0.99) < 47, "Spot is displayed to four decimals");
      const note = await value.innerText();
      const copper = asNumber(note.match(/three-month copper is ([$,.0-9]+)\/t/)[1]);
      const silicon = asNumber(note.match(/#553 silicon is ([$,.0-9]+)\/t/)[1]);
      assert.deepEqual(rows.slice(1).map(asNumber), [Math.round(598.5 * copper), 7022400, Math.round(1995.3 * silicon)]);
      assert.match(await customer.innerText(), /The recycler extracts the silver/);
      assert.match(await company.innerText(), /PV Circonomy extracts the silver/);
      const unitPrices = (await customer.locator("#gross-revenue tbody td:nth-child(4)").allTextContents()).map(asNumber);
      assert.deepEqual(unitPrices.slice(3), [copper, 160, silicon]);
      const customerNote = await customer.locator("#gross-revenue").innerText();
      assert.equal(Number(customerNote.match(/95% of \$(\d+\.\d+)/)[1]), spot);
      assert.ok(Math.abs(unitPrices[1] - spot * 0.95 * 1e6 / 31.1034768) < 2);
      assert.doesNotMatch(customerNote, /85%/);
      const total = asNumber(await value.locator("tfoot td").innerText());
      assert.ok(Math.abs(total - rows.map(asNumber).reduce((sum, amount) => sum + amount, 0)) <= 2);
      assert.ok((await summary.innerText()).includes("US$" + (total / 1e6).toFixed(1) + " million"));
      assert.ok(Math.abs(asNumber(oneLine) - total / 10) <= 0.55);
      const annualRevenue = await columns.last().getAttribute("aria-label");
      assert.ok(Math.abs(asNumber(annualRevenue.match(/annual revenue ([$,\d]+), equipment/)[1]) - (1e7 + 4 * total)) <= 2.5);
      assert.equal(await value.locator('a[href="#economics"]').count(), 1);
      assert.equal(await value.locator('a[href="#offtake"]').count(), 1);
      assert.match(await page.locator("#gross-revenue tbody").textContent(), /Recycled aluminum/);
      assert.equal(await section.evaluate(s => s.scrollWidth > s.clientWidth + 1), false);
      await summary.click();
    }

    for (const id of ["performance", "process", "easycycle", "recycling-costs", "feedstock", "policies"]) {
      await page.evaluate(id => { location.hash = id; }, id);
      const content = page.locator("#" + id);
      await content.waitFor({ state: "visible" });
      assert.ok(await content.evaluate(node => node.parentElement.open));
      await page.locator("details:has(> #" + id + ") > summary").click();
      await content.waitFor({ state: "hidden" });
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
