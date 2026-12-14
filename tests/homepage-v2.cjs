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
      assert.equal(await page.locator("#technology-title").innerText(), "Built for material quality and throughput.");
      assert.equal(await page.locator("#economics-title").innerText(), "One equipment sale can lead to years of material supply.");
      assert.equal(await page.locator("#easycycle-title").innerText(), "Connecting upstream liability with downstream benefit.");
      assert.equal(await page.locator("#operating-title").innerText(), "Every new line makes the network stronger.");
      const roles = page.locator("#easycycle .hn-body strong");
      assert.deepEqual(await roles.allTextContents(),
        ["Solar farm owners", "Recyclers", "Manufacturers"]);
      assert.ok(await roles.evaluateAll(nodes => nodes.every(node => getComputedStyle(node).color === "rgb(0, 0, 0)")));
      await page.locator("#technology").evaluate(node => node.scrollIntoView({ behavior: "instant" }));
      assert.ok(await page.evaluate(() => window.scrollY > 0));
      await page.getByRole("link", { name: "PV Circonomy home", exact: true }).click();
      await page.waitForFunction(() => window.scrollY === 0, null, { timeout: 5000 });
      assert.deepEqual(await page.locator(".hn-links a").evaluateAll(nodes => nodes.map(n => n.pathname)),
        ["/pv-circulator/", "/recycling/", "/easycycle/", "/investor/"]);
      for (const id of ["technology", "economics", "easycycle", "operating"]) {
        const paragraphs = await page.locator("#" + id + " .hn-body").evaluateAll(nodes => nodes.map(node => {
          const style = getComputedStyle(node);
          return {
            fontSize: style.fontSize,
            bodySize: style.getPropertyValue("--pv-type-body").trim(),
            lineHeight: parseFloat(style.lineHeight),
            bodyHeight: parseFloat(style.fontSize) * parseFloat(style.getPropertyValue("--pv-body-leading")),
          };
        }));
        assert.ok(paragraphs.length > 0, id + " body copy");
        for (const typography of paragraphs) {
          assert.equal(typography.fontSize, typography.bodySize, id + " body size");
          assert.ok(Math.abs(typography.lineHeight - typography.bodyHeight) < 0.01, id + " body leading");
        }
        const copy = await page.locator("#" + id + " .hn-copy").boundingBox();
        const visual = await page.locator("#" + id + " .hn-visual").boundingBox();
        if (width === 390) assert.ok(visual.y >= copy.y + copy.height - 1);
        else {
          assert.ok(Math.abs(visual.x - width * 0.43) < 1, id + " split position");
          assert.ok(Math.abs(visual.width - width * 0.57) < 1, id + " visual width");
        }
      }
      const text = await page.locator("body").innerText();
      assert.doesNotMatch(text, /TSGC|鴻躉|東建安|道易|valuation|\bIRR\b|Haris|Inox|SDG&E/i);
      assert.ok(text.includes("336,960"));
      assert.equal(await page.locator("#mission .hn-lede").innerText(),
        "We recycle solar panels, supply PV Circulator equipment to local recyclers, and bring their recovered materials together to supply manufacturers.\n" +
        "Every new PV Circulator can expand our material recovery network.");
      assert.equal(await page.locator("#technology .hn-metrics dt").count(), 4);
      assert.equal(await page.locator("#easycycle a:last-child").getAttribute("href"), "/easycycle/");
      assert.equal(await page.locator("#operating .hn-links a").count(), 1);
      await page.locator("#operating").getByRole("button", { name: "Taiwan", exact: true }).click();
      const project = page.locator("#location-project");
      assert.equal(await project.locator("h3").innerText(), "Taiwan · Hydrogen from recovered silicon");
      assert.match(await project.locator("p").innerText(), /Miaoli.*government build-operate-transfer \(BOT\) project.*late 2027/);
      const tiles = page.locator("#economics .hn-tiles a");
      assert.equal(await tiles.count(), 9);
      assert.equal(await tiles.first().getAttribute("href"), "/material-upcycling/high-purity-recycled-glass/");
      assert.equal(await tiles.first().locator("img").getAttribute("src"), "/images/materials/recycled-glass-detail.webp");
      assert.equal(await tiles.filter({ hasText: "Recovered Cell Powder" }).locator("img").getAttribute("src"),
        "/images/materials/cell-powder-detail.webp");
      for (const w of width === 390 ? [320, 390] : [width]) {
        await page.setViewportSize({ width: w, height: page.viewportSize().height });
        const gaps = await tiles.evaluateAll(items => {
          const boxes = items.map(a => a.getBoundingClientRect());
          return [boxes[1].left - boxes[0].right, boxes[3].top - boxes[0].bottom];
        });
        assert.deepEqual(gaps.map(Math.round), w <= 760 ? [2, 2] : [3, 3]);
      }
      const links = await tiles.evaluateAll(nodes => nodes.map(node => node.pathname));
      assert.equal(new Set(links).size, 9);
      const detail = await browser.newPage({viewport:{width,height:900}});
      const sitemap = await (await page.request.get(base + "/sitemap.xml")).text();
      const paths = new Set();
      for (const path of links) {
        assert.ok(sitemap.includes(path));
        const result = await detail.goto(base + path);
        assert.equal(result.status(),200,path);
        assert.equal(await detail.locator("main h1").count(),1);
        assert.ok((await detail.locator("main").innerText()).includes("Published specifications are configuration-"));
        assert.equal(await detail.evaluate(() => document.documentElement.scrollWidth),width,path);
        assert.ok(await detail.locator("main img").evaluate(img => img.naturalWidth>0));
        for (const link of await detail.locator("main a").evaluateAll(nodes => nodes.map(a => a.getAttribute("href")))) {
          if(link.startsWith("/")) paths.add(link);
        }
        if(process.env.PV_SCREEN_DIR && [0,4,8].includes(links.indexOf(path))) {
          await detail.evaluate(() => document.fonts.ready);
          await detail.screenshot({path:process.env.PV_SCREEN_DIR+"/"+path.split("/")[2]+"-"+width+".png",fullPage:true});
        }
      }
      await detail.close();
      for(const path of paths) assert.ok((await page.request.get(base+path)).ok(),path);
      console.log(width, "verified nine pages and internal targets", Array.from(paths));
      await page.getByRole("link", { name: "For Investors" }).click();
      await page.locator("#inquiry form").waitFor({state:"attached"});
      await page.close();
    }
    const page = await browser.newPage();
    for (const suffix of ["#pricing", "?market=US#pricing", "#delivery", "#faq", "#recycling", "#traceability"]) {
      await page.goto(base + "/" + suffix);
      await page.waitForURL(base + "/recycling/" + suffix, {timeout:5000});
    }
    for (const path of ["/#pricing", "/?market=US#pricing", "/services/"]) {
      await page.goto(base + path);
      await page.waitForURL(base + "/recycling/" + (path === "/#pricing" ? "" : "?market=US") + "#pricing");
      await page.waitForFunction(() => Math.abs(document.getElementById("pricing").getBoundingClientRect().top)<2,null,{timeout:5000});
      console.log(path, page.url(), "pricing visible");
    }
    for (const path of ["/services/", "/recycling-estimate/", "/pv-circulator/"]) {
      const response = await page.goto(base + path);
      assert.equal(response.status(), 200);
      if (path === "/services/") assert.equal(page.url(), base + "/recycling/?market=US#pricing");
    }
    console.log("Homepage layout, public copy, company inquiry and service routes passed.");
  } finally {
    await browser.close();
  }
})();
