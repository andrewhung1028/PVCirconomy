const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const base = process.env.PV_TEST_BASE_URL || "http://localhost:3127";
const chapters = ["overview", "wave", "stakes", "system", "owners", "offtake",
  "materials", "regulation", "network", "scale", "pathways"];
const paths = ["/recycling/#pricing", "/business-case/?market=US&panelsPerMonth=1234",
  "/solutions/inquiry/?topic=materials&market=US", "/solutions/inquiry/?topic=deployment&market=US",
  "/investor/"];

async function layout(page, width, height) {
  await page.setViewportSize({ width, height });
  await page.evaluate(() => document.fonts.ready);
  const issues = await page.evaluate(() => {
    const rect = selector => document.querySelector(selector).getBoundingClientRect();
    const problems = [...document.querySelectorAll("main > section")].filter(s => s.scrollWidth > s.clientWidth + 1).map(s => s.id);
    const intro = getComputedStyle(document.querySelector("#overview .os-legacy-line"));
    if (intro.fontSize !== intro.getPropertyValue("--pv-type-body").trim()) problems.push("hero body size");
    if (rect(".pv-hero-copy").top - rect("#overview").top < rect(".pv-header").height) problems.push("hero heading");
    if (rect(".pv-hero-copy").bottom > rect(".pv-down").top) problems.push("hero link");
    const video = rect("#offtake video");
    const timeline = rect("#offtake .pvc2-process-progress");
    const description = rect("#offtake .pvc2-process-description");
    if (video.bottom > timeline.top + 1 || timeline.bottom > description.top + 1) problems.push("process");
    const tabs = [...document.querySelectorAll("main [role=tablist][aria-labelledby$='-label'] [role=tab]")];
    if (tabs.length !== 11 || tabs.some(tab => getComputedStyle(tab).textAlign !== "left" || tab.scrollWidth > tab.clientWidth + 1)) problems.push("benefit tabs");
    const summaries = [...document.querySelectorAll("main > section > details > summary")];
    if (summaries.length !== 8 || summaries.some(summary => {
      const style = getComputedStyle(summary);
      return style.fontWeight !== style.getPropertyValue("--pv-weight-bold").trim()
        || style.fontSize !== style.getPropertyValue("--pv-type-body").trim();
    })) problems.push("expandable headings");
    if (document.documentElement.scrollWidth > innerWidth) problems.push("page");
    return problems;
  });
  assert.deepEqual(issues, [], width + "px overflow or overlap");
}

async function checkBenefits(page) {
  for (const [id, labels] of Object.entries({
    owners: ["Lower recycling costs", "Public trust", "Carbon savings"],
    offtake: ["Higher material value", "Lower costs", "Reliable offtake"],
    materials: ["Quality recycled materials", "Brand value"],
    regulation: ["Less waste", "Local industry", "Public oversight"],
  })) {
    const section = page.locator("#" + id);
    const tabs = section.getByRole("tab");
    assert.deepEqual(await tabs.allTextContents(), labels);
    const titles = new Set(), visuals = new Set();
    for (const tab of await tabs.all()) {
      await tab.click();
      const panel = section.getByRole("tabpanel");
      assert.equal(await panel.count(), 1);
      assert.equal(await tab.getAttribute("aria-selected"), "true");
      assert.equal(await tab.getAttribute("aria-controls"), await panel.getAttribute("id"));
      assert.equal(await panel.getAttribute("aria-labelledby"), await tab.getAttribute("id"));
      titles.add(await panel.locator("h2").innerText());
      visuals.add(await panel.locator(":scope > div:last-child").evaluate(node =>
        Array.from(node.querySelectorAll("img"), img => img.src).join(",") || node.innerText));
      assert.ok(await tabs.evaluateAll(buttons => buttons.every(b => b.scrollWidth <= b.clientWidth + 1)));
    }
    assert.equal(titles.size, labels.length);
    assert.equal(visuals.size, labels.length);
    await tabs.last().press("ArrowRight");
    assert.ok(await tabs.first().evaluate(node => document.activeElement === node && node.ariaSelected === "true"));
    await tabs.first().press("ArrowLeft");
    assert.equal(await tabs.last().getAttribute("aria-selected"), "true");
    await tabs.last().press("Home");
    assert.equal(await tabs.first().getAttribute("aria-selected"), "true");
    if (id === "offtake") {
      await tabs.first().press("End");
      assert.equal(await tabs.last().getAttribute("aria-selected"), "true");
    }
  }
}

async function checkHeader(page, width) {
  await page.setViewportSize({ width, height: 844 });
  const header = page.locator("header.pv-header");
  const account = header.locator('button[aria-controls="pv-account-menu"]');
  const mobile = !(await header.locator(".pv-topnav").isVisible());
  for (const [name, label] of [
    ["Company", "Close company information"],
    ["PV Circulator", "Close PV Circulator information"],
    ["Language and market", "Close language and market menu"],
    ["Account", "Close account panel"],
  ]) {
    const nested = mobile && (name === "Company" || name === "PV Circulator");
    if (nested) {
      const toggle = header.locator('[aria-controls="pv-mobile-menu"]');
      await toggle.click();
      const summary = header.locator("#pv-mobile-menu summary").filter({ hasText: name });
      await summary.press("Enter");
      await header.locator("#pv-mobile-menu details[open] a").first().waitFor();
      await summary.press("Escape");
      await summary.waitFor({ state: "hidden" });
      assert.ok(await toggle.evaluate(node => document.activeElement === node));
      continue;
    }
    const trigger = name === "Account" ? account : header.getByRole("button", { name, exact: true });
    await trigger.click();
    const close = header.getByRole("button", { name: label, exact: true });
    await close.locator('svg[aria-hidden="true"]').waitFor();
    assert.equal(await close.innerText(), "");
    const box = await close.boundingBox();
    assert.ok(box.width >= 44 && box.height >= 44 && box.x + box.width <= width);
    if (mobile) await close.press("Enter");
    else await close.click();
    await close.waitFor({ state: "hidden" });
    assert.ok(await trigger.evaluate(node => document.activeElement === node));
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PV_TEST_BROWSER_PATH });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", r => r.request().resourceType() === "media" ? r.abort() : r.continue());
    const url = base + "/solutions/?market=US&panelsPerMonth=1234";
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.locator('#pathways a[href*="panelsPerMonth"]').waitFor();
    assert.equal(await page.locator("#os-title").innerText(), "Owners pay less.\nRecyclers earn more.\nMaterials stay in circulation.");
    assert.deepEqual(await page.locator("main > section").evaluateAll(items => items.map(item => item.id)), chapters);
    assert.deepEqual(await page.locator("#pathways nav a").evaluateAll(items => items.map(item => item.getAttribute("href"))), paths);
    assert.equal(await page.locator('#evidence, a[href="#evidence"], .pv-dots a[href="#first-principles"]').count(), 0);
    assert.equal(await page.locator('#system a[href="/easycycle/"]').count(), 1);
    const oversight = page.locator("#regulation-panel-2");
    assert.equal(await oversight.locator('img[src="/images/easycycle-phones-hd.webp"]').count(), 1);
    assert.match(await oversight.textContent(), /automatically generates a recycling record/);
    assert.match(await oversight.textContent(), /decentralized ledger/);
    const offtake = page.locator('#offtake a[href="/support/?market=US&topic=offtake#contact"]');
    assert.equal(await offtake.count(), 1);
    const applications = page.locator("#materials a[href^='/material-upcycling/']");
    assert.deepEqual(await applications.locator("small").allTextContents(), ["Glass", "Silicon", "Cell powder", "EVA"]);
    assert.match(await applications.nth(1).innerText(), /Metallurgical-grade silicon for aluminum alloys/);
    const costs = page.locator("#owners .os-cost-benchmark");
    assert.deepEqual(await costs.locator(".os-cost-column span").allTextContents(), ["PV Circonomy", "Shredding", "Thermal processing"]);
    assert.doesNotMatch(await costs.textContent(), /landfill|NREL/i);
    assert.doesNotMatch(await costs.getByRole("img", { includeHidden: true }).getAttribute("aria-label"), /landfill/i);
    assert.match(await page.locator("#scale").innerText(), /government build-operate-transfer/);
    for (const [width, height] of [[1964,1345], [1684,1345], [1280,720], [820,1024], [390,844], [320,568]]) {
      await layout(page, width, height);
      console.log(width, "Our Solution layout passed");
    }
    for (const width of [1964, 390]) await checkHeader(page, width);
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const roles = page.locator("#stakes button");
      assert.equal(await roles.count(), 4);
      assert.equal(await roles.first().evaluate(el => el.firstChild.textContent), "Panel owners");
      assert.doesNotMatch(await page.locator("main").textContent(), /solar farm owners/i);
      await checkBenefits(page);
      for (let i = 0; i < 4; i++) {
        await roles.nth(i).click();
        await page.locator('#role-benefit a[href="' + paths[i] + '"]').waitFor();
        assert.equal(await roles.nth(i).getAttribute("aria-pressed"), "true");
        const film = page.locator("#role-benefit video");
        if (i === 3) {
          assert.equal(await film.getAttribute("src"), "/videos/pv-circulator-mobile.mp4");
          assert.equal(await film.getAttribute("poster"), "/images/pv-circulator-mobile.webp");
          const box = await film.boundingBox();
          assert.ok(Math.abs(box.width / box.height - 16 / 9) < 0.01);
          await page.getByRole("group", { name: "PV Circulator Mobile video controls" }).waitFor();
        } else {
          assert.equal(await film.count(), 0);
          await page.locator("#role-benefit img").evaluate(img => { img.loading = "eager"; return img.decode(); });
        }
      }
      await roles.first().click();
      assert.equal(await page.locator("#role-benefit video").count(), 0);
      await page.locator('#system a[href="#first-principles"]').click();
      const player = page.locator("#offtake-panel-1 video[controls]");
      await player.waitFor();
      assert.equal(await page.locator("#offtake-tab-1").getAttribute("aria-selected"), "true");
      const stages = page.locator("#offtake-panel-1 .pvc2-process-progress button");
      assert.equal(await stages.count(), 6);
      for (const [index, button] of (await stages.all()).entries()) {
        await button.click();
        assert.equal(await button.getAttribute("aria-current"), "step");
        assert.equal(await player.locator("source").getAttribute("src"), "/videos/pvc-process-0" + (index + 1) + ".mp4");
        const heading = await page.locator("#offtake .pvc2-process-description h3").innerText();
        assert.equal(await button.getAttribute("aria-label"), "Play " + heading);
        await layout(page, width, 900);
      }
      await page.locator("#offtake-tab-2").click();
      assert.equal(await player.isVisible(), false);
      assert.ok(await player.evaluate(element => element.paused));
      const summary = page.locator("#wave > details > summary");
      await summary.click();
      await page.locator("#wave-deck").getByRole("button", { name: /Show slide 2/ }).click();
      await page.locator("#wave-deck .os-wave-global-chart").waitFor();
      await summary.click();
      console.log(width, "Role selection, benefit tabs, process stages and retirement charts passed");
    }
    for (const id of ["economic", "value", "conventional"]) {
      await page.goto(url + "#" + id, { waitUntil: "domcontentloaded" });
      await page.locator("details[open] #" + id).waitFor();
      await page.locator("#" + id).evaluate(el => el.closest("details").open = false);
    }
    await offtake.click();
    const contact = page.locator("#support-results + #contact form");
    await contact.waitFor();
    assert.equal(new URL(page.url()).hash, "#contact");
    assert.equal(await contact.locator('input[name="subject"]').inputValue(), "Material offtake");
    assert.equal(await contact.getAttribute("action"), "mailto:business@pvcirconomy.com");
    await page.goto(url + "#materials", { waitUntil: "domcontentloaded" });
    await applications.nth(1).click();
    await page.locator("#silicon").waitFor();
    assert.equal(new URL(page.url()).hash, "#silicon");
    await page.locator('main a[href*="material=recovered-cell-powder"]').first().click();
    await page.getByRole("heading", { name: "Discuss material sourcing" }).waitFor();
    assert.match(await page.locator('select[name="material"]').inputValue(), /cell powder/i);
    await page.goto(base + "/solutions/?market=JP#pathways", { waitUntil: "domcontentloaded" });
    await page.locator('.pv-dots a[href="#pathways"][aria-current]').waitFor({ state: "attached" });
    await page.locator('#pathways a[href*="topic=recycling&market=JP"]').waitFor();
    await page.locator('#pathways a[href*="topic=deployment"]').click();
    await page.getByRole("heading", { name: "Discuss local deployment" }).waitFor();
    assert.equal(await page.locator('input[name="location"]').inputValue(), "Japan");
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 810 });
      assert.ok(await page.evaluate(() => {
        const content = document.querySelector("main a").getBoundingClientRect();
        return content.top + scrollY > document.querySelector("header").getBoundingClientRect().bottom &&
          content.left > 0 && document.documentElement.scrollWidth <= innerWidth;
      }), "Inquiry header spacing at " + width);
    }
    assert.deepEqual(errors, []);
    console.log("Chart links, material inquiry and regional actions passed.");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
