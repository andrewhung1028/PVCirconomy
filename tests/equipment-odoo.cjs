// Offline, including when real Odoo and database credentials exist in the environment.
const assert = require("node:assert/strict");
const { createHash, randomUUID } = require("node:crypto");
const Module = require("node:module");
const { PGlite } = require("@electric-sql/pglite");
require("./helpers/typescript.cjs");

const db = new PGlite();
const sql = async (parts, ...args) => (await db.query(
  parts.reduce((q, part, i) => q + part + (i < args.length ? "$" + (i+1) : ""), ""), args
)).rows;
let access = 200;
const load = Module._load;
Module._load = function(name, ...args) {
  if (name === "server-only") return {};
  if (name.endsWith("/db/client")) return { database: () => sql };
  if (name.endsWith("/auth/microsoft")) return {
    adminAccess: async (resource, method) => {
      assert.equal(resource, "quotations");
      assert.equal(method, "GET");
      return access === 200 ? null : new Response(null, { status: access });
    }
  };
  return load.call(this, name, ...args);
};
const { quoteCase, listedQuotes, linkSalesDocument, initializeSigningStore } = require("../server/equipment-mou/cases.ts");
const { findIssuedOrder, quoteDetails, quotePdf } = require("../server/equipment-mou/odoo.ts");
const { GET } = require("../app/admin/quotations/equipment/[id]/pdf/route.ts");
Module._load = load;

const id = randomUUID(), unsigned = randomUUID(), other = randomUUID();
const number = "PV-" + id.toUpperCase();
const order = { id: 12, state:"sent", name: "S100", partner_id: [82, "Buyer"], currency_id: [3, "USD"],
  origin: number, client_order_ref: false, date_order: "2026-09-03 00:00:00", validity_date: false,
  amount_total: 20, amount_untaxed: 20, amount_tax: 0 };
const partner = { commercial_company_name: " BUYER ", email: "buyer@example.org" };
const bytes = Buffer.from("%PDF-1.7\nfixture\n%%EOF\n");
const file = { id: 51, name: "Quotation - S100.pdf", checksum: createHash("sha1").update(bytes).digest("hex"),
  file_size: bytes.length, create_date: "2026-09-03 00:00:00" };
let orders = [order], status = 200, binary = bytes, calls = 0, binaryReads = 0;
process.env.ODOO_API_KEY = "fixture";
global.fetch = async (url, init) => {
  calls++;
  assert.equal(init.headers.Authorization, "Bearer fixture");
  assert.equal(init.cache, "no-store");
  assert.equal(init.redirect, "error");
  assert.equal(init.method, "POST");
  assert.match(url, /^https:\/\/tsgc\.odoo\.com\/json\/2\/[a-z.]+\/search_read$/);
  const { domain, fields, context } = JSON.parse(init.body);
  const has = (k, v) => domain.some(d => d[0] === k && d[1] === "=" && d[2] === v);
  if (status !== 200) return new Response("private upstream details", { status });
  switch (url.split("/").at(-2)) {
    case "res.company": return Response.json([{id:8,name:"PV Circonomy Company"}]);
    case "sale.order":
      assert.ok(has("company_id",8));
      assert.deepEqual(context.allowed_company_ids,[8]);
      assert.ok(has("state", "sent") || domain.some(([k,op,v])=>k==="state" && op==="in" && v.join()==="sent,sale"));
      assert.ok(has("name", "S100") || (has("origin", number) && has("client_order_ref", number)));
      return Response.json(orders);
    case "res.partner":
      assert.ok(has("id", 82));
      return Response.json([partner]);
    case "sale.order.line":
      assert.ok(has("order_id", 12));
      return Response.json([{ id: 1, name: "Equipment", product_uom_qty: 2, product_uom_id: [1,"set"],
        price_unit: 10, discount: 0, price_subtotal: 20 }]);
    case "ir.attachment":
      assert.ok(has("res_model","sale.order") && has("res_id",12) && has("mimetype","application/pdf"));
      if (fields.includes("datas")) {
        binaryReads++;
        assert.ok(has("id", 51) && has("checksum", file.checksum) && has("name", file.name));
        return Response.json([{ datas: binary.toString("base64") }]);
      }
      return Response.json([file, { ...file, id: 52, name: "Pro-Forma - S100.pdf" },
        { ...file, id: 53, name: "Internal costs - S100.pdf" }, { ...file, id: 54, name: "Quotation - XS100.pdf" },
        { ...file, id: 55, name: "Quotation - S100.pdf", file_size: 5000000 }]);
    default: throw Error("Unexpected model");
  }
};
function pdf(caseId = id, query = "file=51") {
  return GET(new Request("https://example.org/?"+query), { params: Promise.resolve({ id: caseId }) });
}

async function run() {
  await initializeSigningStore();
  for (const key of [id, unsigned, other]) {
    await sql`INSERT INTO pv_equipment_mou_acceptances(id, document, completed_at)
      VALUES (${key}, ${JSON.stringify({ contact:{company:"Buyer",email:"buyer@example.org"} })}::jsonb,
      ${key === unsigned ? null : "2026-09-02"})`;
  }
  assert.equal(await quoteCase(unsigned), null);
  assert.equal(await quoteCase(""), null);
  assert.equal((await listedQuotes("")).length, 0);
  for (access of [401,403]) assert.equal((await pdf()).status, access);
  access = 200;
  for (const key of [unsigned, other, "invalid", ""]) assert.equal((await pdf(key)).status,404);
  assert.equal(calls, 0);
  const candidate = await quoteCase(number);
  assert.deepEqual(await findIssuedOrder(candidate), { ...order, draftCompanyId:8 });
  assert.deepEqual(await findIssuedOrder(candidate, "S100"), { ...order, draftCompanyId:8 });
  assert.equal(await linkSalesDocument(id, "S100", "quotation", order.id), true);
  assert.equal(await linkSalesDocument(id, "S100", "quotation", order.id + 1), false);
  assert.equal(await linkSalesDocument(id, "S101", "quotation"), false);
  assert.equal((await listedQuotes(number))[0].id, id);
  assert.equal((await listedQuotes("s100"))[0].id, id);
  assert.equal((await listedQuotes("s10")).length, 0);
  const item = await quoteCase(id);
  assert.equal(item.draftId, order.id);
  orders = [{...order, id:order.id + 1}];
  await assert.rejects(findIssuedOrder(item), /案件編號不符/);
  orders = [order];
  assert.deepEqual(await findIssuedOrder(item, "OTHER"), { ...order, draftCompanyId:8 });
  orders = [{...order, state:"sale"}];
  await assert.rejects(findIssuedOrder(candidate), /核對報價狀態/);
  assert.equal((await findIssuedOrder(item)).state,"sale");
  orders = [{...order, state:"cancel"}];
  await assert.rejects(findIssuedOrder(item), /核對報價狀態/);
  orders = [order];
  const {lines, files} = await quoteDetails(await findIssuedOrder(item));
  assert.equal(lines[0].price_subtotal,20);
  assert.deepEqual(files.map(f=>[f.id, f.kind, f.available]),[[51,"報價單",true],[52,"形式發票",true],[55,"報價單",false]]);
  for (const fileId of [53,54,55,56]) assert.equal(await quotePdf(item,fileId),null);
  assert.equal(binaryReads,0);
  for (const mode of ["inline","attachment"]) {
    const res = await pdf(id,"file=51"+(mode === "attachment" ? "&download=1":""));
    assert.equal(res.status,200);
    assert.ok(res.headers.get("Content-Disposition").startsWith(mode+";"));
    assert.equal(res.headers.get("Cache-Control"),"private, no-store");
    assert.deepEqual(Buffer.from(await res.arrayBuffer()),bytes);
  }
  binary = Buffer.from("%PDF-1.7\naltered\n%%EOF\n");
  assert.equal((await pdf()).status,502);
  partner.commercial_company_name = "Different buyer";
  await assert.rejects(findIssuedOrder(item), /簽署方/);
  partner.commercial_company_name = "Buyer";
  orders = [{ ...order, origin: "PV-" + other }];
  await assert.rejects(findIssuedOrder(item), /案件編號不符/);
  orders = [order, order];
  await assert.rejects(findIssuedOrder(item), /重複/);
  orders = [];
  await assert.rejects(findIssuedOrder(item), /查無/);
  status = 401;
  await assert.rejects(findIssuedOrder(item), /讀取權限/);
  delete process.env.ODOO_API_KEY;
  await assert.rejects(findIssuedOrder(item), /尚未設定/);
  console.log("Equipment quotations: access, signed cases, exact matching, linking and PDF checks passed");
}
run().finally(() => db.close()).catch(error => {console.error(error);process.exitCode=1;});
