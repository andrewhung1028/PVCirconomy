// Run with a local Next.js server, e.g. node scripts/process-guide-pdf.cjs 3000
const { PDFDocument } = require("pdf-lib");
const { chromium } = require("playwright");
const { mkdir, writeFile } = require("node:fs/promises");
const path = require("node:path");

const port = Number(process.argv[2] || 3000);
const output = path.join(__dirname, "../public/documents");

async function generate() {
  const browser = await chromium.launch({ executablePath: process.env.PV_TEST_BROWSER_PATH });
  try {
    await mkdir(output, { recursive: true });
    for (const [locale, prefix] of [["zh-TW", "/zh"], ["ja-JP", "/ja"], ["en-US", ""]]) {
      const page = await browser.newPage({ locale });
      await page.emulateMedia({ media: "print" });
      const response = await page.goto(`http://127.0.0.1:${port}${prefix}/support/pv-circulator-process/`);
      if (!response.ok()) throw new Error(`Reader failed: ${response.status()}`);
      await page.locator("main article #site-planning").waitFor();
      await page.addStyleTag({ content: "nextjs-portal { display: none !important }" });
      await page.evaluate(async () => {
        document.documentElement.lang = document.querySelector("main").closest("[lang]").lang;
        await document.fonts.ready;
        await Promise.all([...document.querySelectorAll("main img")].map(img => img.decode()));
        const sheets = document.querySelectorAll("main article > div:has(> section)");
        for (const [index, sheet] of sheets.entries()) {
          const limit = sheet.getBoundingClientRect().bottom - 30;
          const overflow = [...sheet.querySelectorAll("img,svg,p,dd,figure,section")].find(el =>
            el.getBoundingClientRect().bottom > limit);
          if (overflow) throw new Error(`Page ${index + 1} overflows at ${overflow.tagName} (${document.documentElement.lang})`);
        }
      });
      const pdf = await page.pdf({
        format: "A4", printBackground: true, preferCSSPageSize: true, tagged: true, outline: true,
      });
      const document = await PDFDocument.load(pdf);
      if (document.getPageCount() !== 6) throw new Error(`Unexpected page count: ${locale}, ${document.getPageCount()}`);
      for (const [index, sheet] of document.getPages().entries()) {
        if ((sheet.getWidth() > sheet.getHeight()) !== (index === 0)) {
          throw new Error(`Unexpected orientation on ${locale} page ${index + 1}`);
        }
      }
      const filename = `PV-Circulator-Process-${locale}.pdf`;
      await writeFile(path.join(output, filename), pdf);
      console.log(filename, pdf.length);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
generate().catch(error => { console.error(error); process.exitCode = 1; });
