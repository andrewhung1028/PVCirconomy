const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const ts = require("typescript");

const temp = fs.mkdtempSync(path.join(os.tmpdir(), "pv-quotation-email-"));
for (const file of [
  "lib/quotation-email",
  "lib/quotation-export",
  "lib/quotation-pdf",
  "lib/quotation-document",
  "lib/batch-quote",
  "lib/pricing-rules",
  "lib/pickup",
  "lib/panel-weight",
  "lib/recycling-quote",
]) {
  const output = path.join(temp, `${file}.js`);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(
    output,
    ts.transpileModule(
      fs.readFileSync(path.join(__dirname, "..", `${file}.ts`), "utf8"),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
          esModuleInterop: true,
        },
      },
    ).outputText,
  );
}

const { quotationEmail } = require(path.join(temp, "lib/quotation-email.js"));
const { initialRules } = require(path.join(temp, "lib/pricing-rules.js"));
const line = {
  id: "line-1",
  mode: "watts",
  quantity: "300",
  watts: "350",
  condition: "complete",
  scale: "truck",
  modelQuery: "",
  selectedModel: null,
  length: "",
  width: "",
  dimensionUnit: "mm",
  construction: "glass-backsheet",
};
const base = {
  document: {
    id: "PVC-TEST",
    issued: "2026-11-18T12:00:00.000Z",
    expires: "2026-11-25T12:00:00.000Z",
    text: "Prepared for: Jane Owner\nEmail: jane@example.com\nCompany: Solar Owner LLC",
  },
  lines: [line],
  pricing: { version: "test", createdAt: "2026-11-18T00:00:00.000Z", rules: initialRules },
  processingTotal: 3375,
  recipient: "jane@example.com",
};
const message = quotationEmail({
  ...base,
  order: {
    id: "ORD-TEST",
    deliveryMethod: "pickup",
    bookings: [{ date: "2026-12-04", period: "am", vehicle: "truck", count: 1 }],
    freightTotal: 725,
    freightBreakdown: {
      baseAmount: 625,
      knownSubtotal: 725,
      services: [{ label: "Manual handling", amount: 100 }],
      pending: ["Receiving appointment time requires confirmation"],
    },
    originAddress: { address1: "100 Solar Way", city: "Fresno", state: "CA", postalCode: "93721" },
  },
});

assert.match(message.subject, /recycling order request ORD-TEST/i);
assert.match(message.html, /<table/);
assert.match(message.html, /350 W solar panel/);
assert.match(message.html, /Manual handling/);
assert.match(message.html, /PV Circonomy will bring a pallet jack/);
assert.doesNotMatch(quotationEmail(base).html, /pallet jack/i);
const pickupEmail = services => quotationEmail({
  ...base, pickup: { id: "pickup", distanceMiles: 12, breakdown: { services } },
}).html;
const liftgate = { key: "liftgate", label: "Liftgate", amount: 90 };
assert.doesNotMatch(pickupEmail([liftgate]), /pallet jack/i);
for (const amount of [null, 0, 100]) {
  const html = pickupEmail([liftgate, { key: "handling", label: "Manual handling", amount }]);
  assert.equal(html.match(/pallet jack/gi)?.length, 1);
}
assert.match(message.html, /Known charges subtotal/);
assert.match(message.html, /\$4,100\.00/);
assert.match(message.html, /Pending confirmation/);
assert.doesNotMatch(message.html, /<pre/);
console.log("Passed: structured quotation and order email tables, totals and pending terms.");

async function checkQuotationExports() {
  fs.symlinkSync(path.resolve(__dirname, "../node_modules"), path.join(temp, "node_modules"), "dir");
  const { quotationSummary, quotationText } = require(path.join(temp, "lib/quotation-export.js"));
  const { quotationPdf } = require(path.join(temp, "lib/quotation-pdf.js"));
  const { PDFDocument } = require("pdf-lib");
  const source = {
    ...base, accessToken: "DO-NOT-EXPORT",
    delivery: {
      method: "pickup", distanceMiles: 437.67, bookings: [{date:"2027-01-15",vehicle:"trailer",period:"am",count:1}],
      address: {street:"10 Example Rd",city:"Fresno",state:"CA",zip:"93721"},
      breakdown: {
        baseAmount: 600, knownSubtotal: 690,
        services: [liftgate, {key:"materials",label:"Packing materials",amount:null},
          {key:"handling",label:"Manual handling",amount:null}],
        pending: ["Packing materials", "Manual handling"],
      },
    },
  };
  const summary = quotationSummary(source);
  const copy = quotationText(summary);
  const email = quotationEmail({...base, proposal:summary});
  for (const output of [copy, email.html]) {
    assert.match(output, /Recycling quotation/);
    assert.match(output, /Proposed delivery windows/);
    assert.match(output, /One-way road distance per vehicle.*437\.67 mi/);
    assert.match(output, /Pickup from 10 Example Rd/);
    assert.match(output, /Known charges subtotal/);
    assert.match(output, /\$4,065\.00/);
    assert.match(output, /bring a pallet jack/);
    assert.doesNotMatch(output, /Packing materials|order request|DO-NOT-EXPORT/i);
  }
  assert.match(pickupEmail([]), /One-way road distance per vehicle.*12 mi/);
  assert.match(quotationText(quotationSummary({...base,delivery:{method:"pickup"}})),/One-way road distance per vehicle.*Pending review/);
  assert.doesNotMatch(quotationText(quotationSummary({...base,delivery:{method:"self"}})),/road distance/);
  const historical = structuredClone(source);
  historical.delivery.breakdown.services[1].amount = 120;
  historical.delivery.breakdown.knownSubtotal += 120;
  assert.match(quotationText(quotationSummary(historical)),/Packing materials.*120\.00/);
  assert.doesNotMatch(quotationText(quotationSummary(base)), /pallet jack|delivery windows/i);
  const doc = await PDFDocument.load(await quotationPdf(summary));
  assert.equal(doc.getTitle(), "Recycling quotation | PVC-TEST");
  assert.deepEqual(doc.getPage(0).getSize(), {width:612,height:792});
  assert.equal(doc.getPageCount(),1);
  const batch = quotationSummary({...source, lines: Array(50).fill(line)});
  const multi = await PDFDocument.load(await quotationPdf(batch));
  assert.ok(multi.getPageCount() > 1);
  console.log("Passed: staff email, copy, pending fees, historic fees and single/multipage quotation PDF.");
}
checkQuotationExports().catch(error => {console.error(error); process.exitCode = 1;});
