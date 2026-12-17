// Run against the local build with node tests/process-guide-ui.cjs [origin].
const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const { PDFDocument } = require("pdf-lib");
const { chromium } = require("playwright");

async function checkGuideEntry(download, locale) {
  const entry = download.locator("xpath=../..");
  const descriptions = {
    "zh-TW": "了解 PV Circulator 的設計原理與製程。",
    "en-US": "Explore PV Circulator’s design principles and recycling process.",
    "ja-JP": "PV Circulator の設計思想とリサイクル工程を紹介します。",
  };
  assert.equal(await entry.locator("p").textContent(), descriptions[locale]);
  const photos = entry.locator("img");
  assert.deepEqual(await photos.evaluateAll(images => images.map(img => img.getAttribute("src"))),
    ["/images/pvc-material-glass.webp"]);
  const photo = photos.first();
  await photo.evaluate(img => img.decode());
  assert.match(await photo.getAttribute("alt"), /Cleaned front glass|清潔後|清掃後/);
  assert.ok(await photo.isVisible());
  assert.ok(await photo.evaluate(img =>
    Math.abs(img.clientWidth * img.naturalHeight / img.naturalWidth - img.clientHeight) < 1
  ), "The glass photograph keeps its original proportions");
}

async function checkDrawingScale(page) {
  const [premium, plus] = await page.locator("#drawing-premium img, #drawing-plus img").evaluateAll(
    images => images.map(img => {
      const { left, width } = img.getBoundingClientRect();
      return { left, width, sourceWidth: img.naturalWidth };
    })
  );
  assert.ok(Math.abs(plus.left - premium.left) < 1, "PLUS drawing aligns with the left edge of Premium");
  const expected = premium.width * plus.sourceWidth / premium.sourceWidth;
  assert.ok(Math.abs(plus.width - expected) < 1, "PLUS and Premium dimension labels use the same scale");
}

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
      await checkGuideEntry(link, locale);
      await page.setViewportSize({ width: 390, height: 854 });
      await checkGuideEntry(link, locale);
      await page.setViewportSize({ width: 1127, height: 854 });
      const [download] = await Promise.all([page.waitForEvent("download"), link.click()]);
      assert.equal(download.suggestedFilename(), file);
      const bytes = await readFile(await download.path());
      assert.ok(bytes.equals(await readFile("public" + pdf)));
      const sheets = (await PDFDocument.load(bytes)).getPages();
      assert.deepEqual(sheets.map(sheet => sheet.getWidth() > sheet.getHeight()), [true, false, false, false, false, false]);
      const search = page.getByRole("searchbox");
      await search.fill("unrelated-query");
      await link.waitFor({ state: "detached" });
      await search.fill("JB Removal Tool");
      await page.locator('#support-results a[download]').waitFor();
      await checkGuideEntry(link, locale);
      await search.fill(term);
      await page.locator('#support-results a[download]').waitFor();
      await page.locator('#support-results a[href="' + reader + '"]').last().click();
      await page.waitForURL(reader);
      await page.locator("#standard").waitFor({ state: "attached" });
      const chart = page.locator("#chart-view");
      assert.match(await chart.textContent(), /JB Removal Tool/);
      assert.equal(await chart.locator("svg").getAttribute("viewBox"), "100 90 1730 976");
      assert.equal(await chart.locator("path").count(), 101);
      assert.doesNotMatch(await chart.textContent(), /appendix|internal|[μµ]m|TBC|H2 concept/i);
      assert.equal(await page.locator("#flow a").count(), 0);
      assert.equal(await page.locator("#chart-view + details summary").count(), 1);
      await page.locator("#flow summary").click();
      await page.locator("#flow ol").waitFor();
      assert.equal(await page.locator("#flow ol li").count(), 3);
      await page.locator("#flow summary").click();
      assert.equal(await page.locator("#panel-layers svg").count(), 2);
      assert.match(await page.locator("#panel-layers").textContent(), /TPT.*Tedlar\/PET\/Tedlar.*PVF/);
      const rear = await page.locator("#panel-layers svg").evaluateAll(views =>
        views.map(view => [...view.querySelectorAll("text")].at(-1).textContent));
      assert.notEqual(rear[0], rear[1]);
      assert.deepEqual(await page.locator("article > div > section").evaluateAll(nodes => nodes.map(n => n.id).slice(0, 4)),
        ["flow", "panel-layers", "process-principles", "equipment"]);
      const principles = page.locator("#process-principles");
      await principles.locator("img").evaluate(photo => photo.decode());
      assert.equal(await principles.locator("dl:first-of-type dt").count(), 3);
      assert.match(await principles.textContent(), /0\.1%.*400%/);
      assert.deepEqual(await principles.locator("dl:last-of-type dd").allTextContents(), ["≈23×", "1.5%", "99.3%"]);
      const rationale = principles.locator("#principles-title + div");
      assert.match(await rationale.textContent(), /distribution feeder|配電饋線|配電線/);
      assert.match(await rationale.textContent(), /process water|製程水|工程用水/);
      assert.match(await rationale.textContent(), /PVDF.*OECD.*PFAS/);
      assert.match(await rationale.textContent(), /chemical form|化學形態|化学形態/);
      const deployment = page.locator("#jb-removal-tool + div");
      assert.match(await deployment.textContent(), /modular design|模組化設計|モジュール式/);
      if (locale === "zh-TW") {
        assert.match(await rationale.textContent(), /集中退役.*快速拆裝.*集運點.*運輸成本.*能耗.*回收率/);
        assert.match(await rationale.textContent(), /含氟.*環境.*二次處理.*成本.*銀.*矽粉.*經濟效益/);
        assert.match(await deployment.textContent(), /快速安裝與拆解.*下一個案場.*長 × 寬 × 高/);
        assert.match(await principles.textContent(), /常溫銑削.*第一道銑削.*背板通常為熱塑性.*熱固性.*回收的物料才有再利用的經濟價值。.*第二道銑削.*篩分與氣流分選/);
        assert.match(await principles.textContent(), /依重量推算.*實測含銀量.*SGS.*回收履歷/);
      }
      assert.deepEqual(await page.locator("#equipment h3").allTextContents(),
        ["JB Removal Tool", "Economic", "Basic", "Premium", "PLUS"]);
      assert.match(await page.locator("#jb-removal-tool p").textContent(), /Economic.*Basic.*Premium/);
      const demo = page.locator("#jb-removal-tool video[controls][playsinline]");
      assert.equal(await demo.getAttribute("src"), "/videos/jb-removal-demo.mp4");
      assert.equal(await demo.locator("track[kind=captions]").getAttribute("srclang"), locale);
      assert.equal(await page.locator("#jb-removal-tool figcaption a").getAttribute("href"),
        "https://jbtool.tsgc.com.tw/videos/jb-removal-demo.mp4");
      assert.ok(await demo.evaluate(video => video.paused));
      await demo.evaluate(async video => {
        video.muted = true;
        video.textTracks[0].mode = "hidden";
        await video.play();
      });
      await page.waitForFunction(() => {
        const video = document.querySelector("#jb-removal-tool video");
        return video.currentTime > 0 && video.videoWidth > 0 && video.textTracks[0].cues?.length;
      });
      await demo.evaluate(video => video.pause());
      const basis = await page.locator("#standard").evaluate(el => el.previousElementSibling.previousElementSibling.textContent);
      assert.doesNotMatch(basis, /以下為品質參考值|實際結果依板型|These reference values depend|以下は参考値で/);
      if (locale === "zh-TW") assert.equal(basis, "純度指特定材料在該批出料中的占比。交貨前請依買方規格檢驗各批材料。");
      assert.deepEqual(await page.locator("#equipment img").evaluateAll(images => images.map(img => img.getAttribute("src"))),
        ["/images/jb-removal-demo.webp", "/images/pvc_specs_economic.png", "/images/pvc_specs_basic.png", "/images/pvc_specs_premium.png", "/images/pvc_specs_pluss.png"]);
      const plusDrawing = page.locator("#plus-module #drawing-plus img");
      await plusDrawing.evaluate(img => img.decode());
      assert.match(await plusDrawing.getAttribute("alt"), /7,227 × 1,883 × 2,120 mm/);
      assert.match(await page.locator("#equipment").textContent(), /2,800 \+ 1,659\.5 \+ 2,767\.5 mm/);
      const plusRow = page.locator("#site-planning tbody tr").filter({ hasText: "PLUS" });
      assert.match(await plusRow.textContent(), /7\.227 × 1\.883 × 2\.12 m13\.61 m²/);
      assert.match(await plusRow.textContent(), /10\.227 × 4\.883 m49\.94 m²/);
      assert.equal(await page.locator("#standard dl dt").count(), 6);
      const photos = page.locator("#standard figure img, #plus figure img");
      assert.deepEqual(await photos.evaluateAll(async images => {
        await Promise.all(images.map(img => img.decode()));
        return images.map(img => img.getAttribute("src"));
      }), ["/images/pvc-material-glass.webp", "/images/materials/recycled-glass-detail.webp", "/images/pvc-plus-fine.webp"]);
      const captions = page.locator("#standard figcaption");
      assert.match(await captions.first().textContent(), /Cleaned front glass|清潔後整片回收的正面玻璃|清掃後.*表面ガラス/);
      assert.equal(await captions.nth(1).textContent(), {
        "en-US": "Glass cleaned with an adhesive removal wheel",
        "zh-TW": "除膠輪處理後的玻璃表面",
        "ja-JP": "接着剤除去ホイール処理後のガラス面",
      }[locale]);
      assert.equal(await page.locator("#plus figure").count(), 1);
      const firstThree = page.locator("#standard dl > div:nth-child(-n+3)");
      assert.equal(await firstThree.locator("dt span").count(), 0);
      assert.doesNotMatch((await firstThree.allTextContents()).join(""), /%/);
      assert.match(await page.locator("#standard dl > div:nth-child(4) dt").textContent(), />1%/);
      assert.match(await page.locator("#standard dl > div:last-child dt").textContent(), />99%/);
      assert.equal(await page.locator("#plus dl dt").count(), 5);
      assert.doesNotMatch(await page.locator("#plus dl").textContent(), /%|純度|purity/i);
      assert.match(await page.locator("#plus dl").textContent(), /50 (微米|μm)/);
      assert.match(await page.locator("#standard dl dd").nth(3).textContent(), /不含玻璃|contains no glass|ガラスが含まれず/);
      if (locale === "zh-TW") {
        assert.deepEqual(await page.locator("#standard dl dt strong").allTextContents(),
          ["接線盒", "鋁框", "背板", "電池粉", "EVA 與銅帶", "整片玻璃"]);
        assert.match(await page.locator("#standard dl dd").nth(1).textContent(), /保持玻璃完整.*鋁框.*不會殘留玻璃/);
        assert.match(await page.locator("#standard dl dd").nth(3).textContent(), /銀濃縮在矽粉中/);
        assert.deepEqual(await page.locator("#plus dl dt strong").allTextContents(),
          ["玻璃碎料", "玻璃細粉", "含銀細粉", "銅帶", "EVA"]);
        assert.match(await page.locator("#plus dl").textContent(), /50 微米.*銀含量.*渦電流分選.*密度差.*氣流分選/);
        const pretreatment = await page.locator("#standard").evaluate(el => el.previousElementSibling.textContent);
        assert.match(pretreatment, /前處理回收.*電纜.*接線盒.*JB Removal Tool/);
        assert.doesNotMatch(pretreatment, /鋁框|背板/);
      }
      assert.equal(await page.locator("#site-planning tbody tr").count(), 4);
      const premium = page.locator("#site-planning tbody tr").filter({ hasText: "Premium" });
      assert.match(await premium.textContent(), /20\.1 × 1\.883 × 2\.12 m/);
      assert.match(await premium.textContent(), /23\.1 × 4\.883 m/);
      assert.deepEqual(await premium.locator("td").allTextContents().then(items => items.slice(-2)), ["100 kW", "400 L/min"]);
      const machine = page.locator("#site-planning figure").getByText("PV Circulator Premium", { exact: true });
      assert.equal(await machine.evaluate(el => getComputedStyle(el).backgroundColor), "rgb(75, 75, 75)");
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
      for (const width of [1440, 1127, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 860 });
        await checkDrawingScale(page);
        const overflow = await page.evaluate(() => [...document.querySelectorAll("main article, #flow, #process-principles, #process-principles dl > div, #equipment, main figure, main table, main tbody tr, main td, main tbody th, main nav")]
          .filter(el => el.getBoundingClientRect().right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1)
          .map(el => el.tagName));
        assert.deepEqual(overflow, [], locale + " " + width + " " + overflow);
        assert.ok(await page.locator("article svg text").evaluateAll(labels => labels.every(el => {
          const rect = el.getBoundingClientRect();
          const box = el.ownerSVGElement.getBoundingClientRect();
          return rect.left >= box.left - 1 && rect.top >= box.top - 1 && rect.right <= box.right + 1 && rect.bottom <= box.bottom + 1;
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
          for (const name of ["economic", "basic", "premium", "plus"]) {
            const input = page.locator(`input[aria-controls="drawing-${name}"]`);
            const target = page.locator("#drawing-" + name);
            await input.check();
            assert.ok(await target.evaluate(el => el.scrollWidth > el.clientWidth * 2));
            await input.uncheck();
            assert.ok(await target.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
          }
        }
      }
      await page.emulateMedia({ media: "print" });
      await checkDrawingScale(page);
      await page.emulateMedia({ media: "screen" });
      await page.goto(reader + "#equipment");
      await page.waitForFunction(() => {
        const top = document.querySelector("#equipment-title").getBoundingClientRect().top;
        return top >= document.querySelector("header").getBoundingClientRect().bottom && top < innerHeight;
      });
      await page.goto(reader + "#plus");
      await page.waitForFunction(() => document.querySelector("#plus").getBoundingClientRect().top < innerHeight);
      assert.deepEqual(errors, []);
      await page.close();
      console.log(locale, "Support, flow, video, materials, section anchors and PDF passed");
    }
  } finally {
    await browser.close();
  }
}

checkGuide().catch(error => { console.error(error); process.exitCode = 1; });
