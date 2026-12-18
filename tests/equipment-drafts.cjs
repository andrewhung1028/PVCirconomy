const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const Module = require("node:module");
const { PGlite } = require("@electric-sql/pglite");
require("./helpers/typescript.cjs");

// Never send writes to a live database or Odoo, even with production credentials.
const db = new PGlite();
const sql = async (parts, ...args) => (await db.query(
  parts.reduce((text, part, i) => text + part + (i < args.length ? "$" + (i + 1) : ""), ""), args
)).rows;
let staff;
const load = Module._load;
Module._load = function(name, ...args) {
  if (name === "server-only") return {};
  if (name.endsWith("/db/client")) return { database: () => sql };
  if (name.endsWith("/auth/microsoft")) return { staffSession: async () => staff };
  if (name === "next/navigation") return { notFound: () => { throw Error("404"); }, redirect: () => { throw Error("redirect"); } };
  return load.call(this, name, ...args);
};
const { initializeSigningStore, linkSalesDocument, quoteCase, listedQuotes } = require("../server/equipment-mou/cases.ts");
const { createDraft, prepareDraft } = require("../server/equipment-mou/drafts.ts");
const { findIssuedOrder, quoteDetails } = require("../server/equipment-mou/odoo.ts");
const { submitDraft } = require("../app/admin/quotations/equipment/[id]/draft/actions.ts");
Module._load = load;
const calls = [], writes = [];
let status = 200, existing = [], price = 1000, blocked = false;
const products = ["PV Circulator 3 – Modular Solar Panel Recycling System","PLUS","JB Removal Tool"].map((name,i) =>
  ({ id: i+1, name, display_name: i === 0 ? name+" (Premium)" : name, product_tmpl_id: [i+10, name] }));
process.env.ODOO_API_KEY = "test";
global.fetch = async (url, init) => {
  const path = new URL(url);
  assert.equal(path.origin, "https://tsgc.odoo.com");
  assert.equal(init.method,"POST");
  assert.equal(init.headers.Authorization,"Bearer test");
  assert.equal(init.redirect,"error");
  const body = JSON.parse(init.body);
  calls.push(path.pathname);
  if (path.pathname === "/json/2/sale.order/create") {
    writes.push(body);
    if (status === 0) throw new Error("response lost");
    return Response.json([75], {status});
  }
  assert.equal(path.pathname.split("/").pop(),"search_read");
  const model = path.pathname.split("/").at(-2);
  if (model !== "res.company") assert.deepEqual(body.context.allowed_company_ids, [8]);
  switch (model) {
    case "res.company": return Response.json([{id:8,name:"PV Circonomy Company"}]);
    case "sale.order":
      assert.ok(body.domain.some(([k,,v])=>k==="company_id" && v===8));
      return Response.json(existing);
    case "sale.order.line":
    case "ir.attachment": return Response.json([]);
    case "res.partner": return Response.json([
      {id:3, display_name:"Buyer", email:"a@example.org", commercial_company_name:"Buyer"},
      {id:10, display_name:"Unrelated", email:"a@example.org", commercial_company_name:"Another company"},
    ]);
    case "product.product": return Response.json(products);
    case "product.pricelist":
      assert.ok(body.domain.some(([k,,v])=>k==="currency_id.name" && v==="USD"));
      return Response.json([{id:9, name:"USD list"}]);
    case "product.pricelist.item":
      return Response.json(products.map((p,i)=>({
        product_id:i===0?[1,p.name]:false, product_tmpl_id:p.product_tmpl_id, compute_price:blocked?"formula":"fixed",
        fixed_price:[price, 50, 3][i], min_quantity:0, date_start:false,date_end:false,
      })));
    default: throw Error("Unexpected request");
  }
};
async function insert(trial=false,complete=true) {
  const id=randomUUID();
  const document={contact:{company:"Buyer",name:"Contact",email:"a@example.org"},mou:{currency:"CAD"},
    input:{lines:2,configuration:"plus",baseConfiguration:"premium",installationMarket:"CA",installationSite:"Toronto",
      purchaseOption:trial?"Trial-based PO (TBP)":"Standard sales"}};
  await sql`INSERT INTO pv_equipment_mou_acceptances(id,document,completed_at)
    VALUES(${id},${JSON.stringify(document)}::jsonb,${complete ? "2026-12-01" : null})`;
  return id;
}
async function form(id) {
  const data = new FormData();
  const model = await prepareDraft(id);
  assert.equal(model.kind,"ready");
  assert.equal(model.buyers.length,1);
  for (const [k,v] of Object.entries({version:model.version,buyer:"3",confirm:"yes",price_unit:"1",state:"sale",company_id:"30"})) data.set(k,v);
  return data;
}
async function main() {
  await initializeSigningStore();
  const id = await insert();
  for(staff of [null,{adminRole:"viewer"},{adminRole:"denied"}])
    await assert.rejects(submitDraft(id,"",new FormData()),/404/);
  assert.equal(await prepareDraft(await insert(false,false)),null);
  assert.equal(await prepareDraft("invalid"),null);
  assert.equal(calls.length,0);
  const data=await form(id);
  data.set("buyer","10");
  await assert.rejects(createDraft(id,"admin",data),/客戶/);
  data.set("buyer","3");
  data.delete("confirm");
  await assert.rejects(createDraft(id,"admin",data),/確認/);
  data.set("confirm","yes");
  price=2000;
  await assert.rejects(createDraft(id,"admin",data),/變更/);
  price=1000;
  blocked=true;
  await assert.rejects(prepareDraft(id),/固定單價/);
  blocked=false;
  existing=[{id:75,name:"S75",state:"draft"}];
  await assert.rejects(createDraft(id,"admin",data),/無法另建/);
  existing=[];
  assert.equal(writes.length,0);
  data.set("tool","yes");
  const attempts=await Promise.allSettled([createDraft(id,"admin",data),createDraft(id,"admin2",data)]);
  assert.equal(attempts.filter(a=>a.status==="fulfilled").length,1);
  assert.equal(writes.length,1);
  const [vals]=writes[0].vals_list;
  assert.equal(vals.company_id,8);
  assert.equal(vals.state,"draft");
  assert.equal(vals.partner_id,3);
  assert.equal(vals.pricelist_id,9);
  assert.equal(vals.origin,"PV-"+id.toUpperCase());
  assert.deepEqual(vals.order_line.slice(0,-1).map(([,,v])=>[v.product_id,v.product_uom_qty,v.price_unit]),[[1,2,1000],[2,2,50],[3,1,3]]);
  assert.match(vals.order_line.at(-1)[2].name,/Standard sales.*\n.*Toronto/);
  assert.equal((await quoteCase(id)).draftId,75);
  assert.equal(await linkSalesDocument(id,"S99","quotation"),false);
  assert.equal(await linkSalesDocument(id,"S99","quotation",99),false);
  assert.equal((await listedQuotes("")).length,0);
  const issued = { id:75, name:"S75", state:"sent", partner_id:[3,"Buyer"], currency_id:[1,"USD"],
    origin:vals.origin, client_order_ref:false, date_order:"2026-12-01", validity_date:false,
    amount_untaxed:2103,amount_tax:0,amount_total:2103 };
  existing=[{...issued,id:99}];
  await assert.rejects(findIssuedOrder(await quoteCase(id)),/案件編號不符/);
  existing=[issued];
  const order = await findIssuedOrder(await quoteCase(id));
  assert.equal(order.id,75);
  assert.deepEqual(await quoteDetails(order),{lines:[], files:[]});
  assert.equal((await prepareDraft(id)).kind,"existing");
  assert.equal(await linkSalesDocument(id,"S75","quotation",75),true);
  await assert.rejects(prepareDraft(id), /已登錄/);
  existing=[];
  const tbp = await insert(true);
  const trial = await form(tbp);
  trial.set("days","181");
  await assert.rejects(createDraft(tbp,"admin",trial),/180/);
  trial.set("days","90");
  trial.set("deposit","500");
  trial.set("fees","x");
  await assert.rejects(createDraft(tbp,"admin",trial),/金額/);
  trial.set("fees","25.50");
  status=403;
  await assert.rejects(createDraft(tbp,"admin",trial),/拒絕/);
  assert.equal((await quoteCase(tbp)).pendingDraft,false);
  status=200;
  staff={adminRole:"admin",oid:"operator"};
  await assert.rejects(submitDraft(tbp,"",trial),/redirect/);
  const items = writes.at(-1).vals_list[0].order_line;
  assert.equal(items.length,3);
  assert.match(items.at(-1)[2].name,/90 days.*500.00.*25.50/);
  const lost=await insert();
  const pending=await form(lost);
  status=0;
  await assert.rejects(createDraft(lost,"admin",pending),/待核對/);
  assert.equal((await quoteCase(lost)).pendingDraft,true);
  await assert.rejects(createDraft(lost,"admin",pending),/待核對/);
  assert.equal(writes.length,4);
  existing=[{id:88,name:"S88",state:"draft"}];
  assert.equal((await prepareDraft(lost)).existing.id,88);
  console.log("Odoo draft tests passed: roles, customer, price, duplicate protection, TBP, rejections and reconciliation.");
}
main().finally(()=>db.close()).catch(e=>{console.error(e);process.exitCode=1;});
