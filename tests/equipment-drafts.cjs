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
const { createDraft, prepareDraft, createCustomer } = require("../server/equipment-mou/drafts.ts");
const { findIssuedOrder, quoteDetails } = require("../server/equipment-mou/odoo.ts");
const { submitDraft, submitCustomer } = require("../app/admin/quotations/equipment/[id]/draft/actions.ts");
Module._load = load;
const calls = [], writes = [];
let clause = "<p>Equipment sales terms</p>";
const deliveryTerms = [{id:47,code:"FOB",name:"Free On Board"},{id:51,code:"CIF",name:"Cost, Insurance and Freight"}];
let incoterms = deliveryTerms;
let status = 200, existing = [], price = 1000, blocked = false;
const products = ["Premium","Renamed extension","Renamed tool","Installation","TBP Usage Fee","Basic","Economic"].map((label,i) => {
  const main = [0,5,6].includes(i);
  const name = main ? "PV Circulator 3 – Modular Solar Panel Recycling System" : label;
  return { id:i+1, name, display_name:main ? name+" ("+label+")" : name, product_tmpl_id:[main?10:i+10,name],
    default_code:({1:"PVC-PLUS",2:"PVC-JBTOOL",3:"PVC-INST",4:"PVC-TBP-USAGE"})[i]||false,uom_id:[42,i===3?"Man-day":i===4?"Panel":"Units"] };
});
const person={id:3, type:"contact", active:true, is_company:false, name:"Contact",
  display_name:"Buyer, Contact", email:"a@example.org", commercial_company_name:"Buyer"};
const company={...person,id:20,is_company:true,name:"Buyer",display_name:"Buyer",email:false};
let partners=[person], partnerWrites=[], customerTimeout=false;
process.env.ODOO_API_KEY = "test";
global.fetch = async (url, init) => {
  const path = new URL(url);
  assert.equal(path.origin, "https://tsgc.odoo.com");
  assert.equal(init.method,"POST");
  assert.equal(init.headers.Authorization,"Bearer test");
  assert.equal(init.redirect,"error");
  const body = JSON.parse(init.body);
  calls.push(path.pathname);
  if (path.pathname === "/json/2/res.partner/create") {
    assert.deepEqual(body.context.allowed_company_ids,[8]);
    partnerWrites.push(body.vals_list[0]);
    if (customerTimeout) throw Error("lost");
    partners=[company,person];
    return Response.json([body.vals_list[0].parent_id?3:20]);
  }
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
    case "res.country":
      if (body.domain[0][2] === "IT") return Response.json([{id:71,code:"IT",name:"Italy"}]);
      assert.deepEqual(body.domain, [["code","=ilike","US"]]);
      return Response.json([{id:17, code:"US", name:"United States"}]);
    case "res.country.state":
      if (body.domain[0][2] === 71) return Response.json([{id:72,code:"CT",name:"Catania"}]);
      assert.deepEqual(body.domain[0],["country_id","=",17]);
      return Response.json([{id:31, code:"CA", name:"California"}]);
    case "res.partner":return Response.json(partners);
    case "sale.order.template":
      assert.ok(body.domain.some(([k,,v])=>k==="company_id" && v===8));
      assert.ok(body.domain.some(([k,,v])=>k==="name" && v==="Equipment Sales"));
      return Response.json([{id:4,number_of_days:21,note:clause}]);
    case "account.incoterms":
      assert.deepEqual(body.domain,[]);
      return Response.json(incoterms);
    case "account.payment.term":return Response.json([{id:34,name:"PVC TBP 50/50"},{id:33,name:"PVC Standard 50/35/15"}]);
    case "product.product": return Response.json(products);
    case "product.pricelist":
      assert.ok(body.domain.some(([k,,v])=>k==="currency_id.name" && v==="USD"));
      return Response.json([{id:9, name:"USD list"}]);
    case "product.pricelist.item":
      return Response.json(products.map((p,i)=>({
        product_id:[0,5,6].includes(i)?[p.id,p.name]:false, product_tmpl_id:p.product_tmpl_id, compute_price:blocked?"formula":"fixed",
        fixed_price:[price,50,3,500,5,150,120][i], min_quantity:0, date_start:false,date_end:false,
      })));
    default: throw Error("Unexpected request");
  }
};
async function insert(trial=false,complete=true) {
  const id=randomUUID();
  const document={terms:{seller:"PV Circonomy Company",agent:null,agentCandidates:[]},contact:{company:"Buyer",name:"Contact",email:"a@example.org",address:"Office 1",phone:"123",jobTitle:"Director"},mou:{currency:"CAD"},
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
  data.set("machine",String(model.lines[0].id));
  data.set("quantity",String(model.lines[0].quantity));
  if (model.lines[1]) data.set("plusQty", String(model.lines[1].quantity));
  data.set("discount","0");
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
  for(const [market,terms] of [
    ["JP",{seller:"東建安股份有限公司"}],
    ["US",{seller:"Another seller"}],
    ["CA",{seller:"PV Circonomy Company",agent:{company:"Local dealer"}}],
    ["US",{seller:"PV Circonomy Company",agentCandidates:["Dealer"]}],
  ]) {
    const agent=await insert();
    await sql`UPDATE pv_equipment_mou_acceptances SET document=jsonb_set(jsonb_set(document,'{terms}',${JSON.stringify(terms)}::jsonb),
      '{input,installationMarket}',${JSON.stringify(market)}::jsonb) WHERE id=${agent}`;
    assert.equal((await quoteCase(agent)).direct,false);
    await assert.rejects(prepareDraft(agent), /代理商/);
    await assert.rejects(createCustomer(agent,"a",new FormData()), /代理商/);
    await assert.rejects(createDraft(agent,"a",new FormData()), /代理商/);
    assert.equal(await linkSalesDocument(agent,"Agent-Q","quotation"),true);
    await assert.rejects(findIssuedOrder(await quoteCase(agent)), /代理商/);
    assert.equal((await listedQuotes("")).length,0);
  }
  assert.equal(calls.length,0);
  await assert.rejects(submitCustomer(id,"",new FormData()),/404/);
  partners=[{...person,commercial_company_name:"Unrelated"}];
  await assert.rejects(prepareDraft(id),/公司不符/);
  partners=[{...company,active:false}];
  await assert.rejects(prepareDraft(id),/封存/);
  partners=[];
  const customerForm=new FormData();
  customerForm.set("version",(await prepareDraft(id)).version);
  await assert.rejects(createCustomer(id,"a",customerForm),/核對/);
  customerForm.set("confirmCustomer","yes");
  const {customerAddress}=require("../server/equipment-mou/address.ts");
  const formAddress = new FormData();
  const sample = "12 Main St, Suite 103, Example City, CA 01234-5678";
  assert.deepEqual(await customerAddress(sample,formAddress,8), {
    street:"12 Main St",street2:"Suite 103",city:"Example City",zip:"01234-5678",country_id:17,state_id:31,
  });
  formAddress.set("state","NY");
  await assert.rejects(customerAddress(sample,formAddress,8),/州／省/);
  const { mouAddress }=require("../lib/mou-address.ts");
  assert.deepEqual(mouAddress("Via Roma 1, Roma, Italia"), {
    street:"Via Roma 1",street2:"",city:"Roma",state:"",zip:"",country:"IT",review:true,
  });
  await assert.rejects(customerAddress("Via Roma 1, Scala B, interno 2",new FormData(),8),/街道地址/);
  assert.equal(mouAddress("1 Main St, Ottawa ON K1A 0B1, Canada").country,"CA");
  assert.equal(mouAddress("1 Main St, Arcadia CA 91006").city,"Arcadia");
  assert.equal(mouAddress("1 Main St, Arcadia, CA, 91006, USA").state,"CA");
  assert.equal(mouAddress("Via Roma 69, Carmiano (LE), 73041, Italy").state,"LE");
  assert.equal(mouAddress("1 Main St, Sydney NSW 2000, Australia").state,"NSW");
  assert.equal(mouAddress("Hauptstraße 1, 01234 Dresden, Deutschland").zip,"01234");
  assert.equal(mouAddress("1 Main St, Somewhere, CA 91006, Italy").review,true);
  const { addressSuggestion }=require("../server/equipment-mou/address.ts");
  const contact={company:"Buyer",email:"a@example.org",address:"Office 1"};
  assert.equal((await prepareDraft(id)).office.fields.city,""); // Never use the installation site.
  await sql`INSERT INTO pv_equipment_offices(company,domain,address,source_url)
    VALUES('Buyer','example.org','Office 1, 95047 Paternò (CT), Italy','https://www.example.org/')`;
  const suggested=(await prepareDraft(id)).office;
  assert.equal(suggested.source,"office");
  assert.deepEqual(suggested.fields,{
    street:"Office 1",street2:"",city:"Paternò",state:"CT",zip:"95047",country:"IT",review:false,
  });
  assert.deepEqual(await customerAddress(contact.address,new FormData(),8,suggested.fields),{
    street:"Office 1",city:"Paternò",zip:"95047",country_id:71,state_id:72,
  });
  for(const change of [{address:"Office 11"},{company:"Other"},{email:"a@other.org"},{address:"Office 1, France"}])
    assert.equal((await addressSuggestion({...contact,...change})).source,"mou");
  await assert.rejects(createCustomer(id,"a",customerForm),/核對/); // stale suggestion
  const otherId=await insert();
  await sql`UPDATE pv_equipment_mou_acceptances SET document=jsonb_set(document,'{contact,address}',
    '"Office 1, 73041 Carmiano (LE), Italy"') WHERE id=${otherId}`;
  assert.equal((await addressSuggestion(contact)).source,"mou"); // different cities, never guess
  await sql`DELETE FROM pv_equipment_offices`;
  assert.equal((await addressSuggestion(contact)).source,"previous");
  await sql`UPDATE pv_equipment_mou_acceptances SET completed_at=NULL WHERE id=${otherId}`;
  assert.equal((await addressSuggestion(contact)).source,"mou");
  const creation=await Promise.allSettled([createCustomer(id,"a",customerForm),createCustomer(id,"b",customerForm)]);
  assert.equal(creation.filter(c=>c.status==="fulfilled").length,1);
  assert.equal(partnerWrites.length,1);
  assert.equal(partnerWrites[0].lang,"en_US");
  assert.equal(partnerWrites[0].child_ids[0][2].lang,"en_US");
  assert.equal(partnerWrites[0].street,"Office 1");
  assert.equal(partnerWrites[0].name,"Buyer");
  assert.equal(partnerWrites[0].is_company,true);
  assert.equal(partnerWrites[0].company_id,8);
  assert.equal(partnerWrites[0].child_ids[0][2].function,"Director");
  assert.equal(partnerWrites[0].child_ids[0][2].email,"a@example.org");
  await assert.rejects(createCustomer(id,"a",customerForm),/核對/);
  partners=[company];
  customerForm.set("version",(await prepareDraft(id)).version);
  await createCustomer(id,"a",customerForm);
  assert.equal(partnerWrites[1].lang,"en_US");
  assert.equal(partnerWrites[1].parent_id,company.id);
  assert.equal(partnerWrites[1].child_ids,undefined);
  assert.equal(partnerWrites[1].street,undefined);
  assert.equal(partnerWrites[1].phone,"123");
  const delta = await insert();
  await sql`UPDATE pv_equipment_mou_acceptances SET document=jsonb_set(document,'{mou}','{"msrpTotal":1999,"currency":"USD"}') WHERE id=${delta}`;
  const comparison=await prepareDraft(delta);
  assert.equal(comparison.equipmentTotal,2100);
  assert.equal(comparison.priceDiffers,true);
  await assert.rejects(createDraft(delta,"a",await form(delta)),/差額/);
  const data=await form(id);
  data.set("incoterm","999");
  await assert.rejects(createDraft(id,"admin",data),/交貨條件/);
  data.delete("incoterm");
  for (const place of [" ", "A".repeat(256), "Harbor\nOther"]) {
    data.set("incoterm_location",place);
    await assert.rejects(createDraft(id,"admin",data),/交貨地點/);
  }
  data.delete("incoterm_location");
  incoterms=[];
  await assert.rejects(createDraft(id,"admin",data),/FOB/);
  incoterms=[...deliveryTerms,{...deliveryTerms[0],id:48}];
  await assert.rejects(createDraft(id,"admin",data),/FOB/);
  incoterms=[{...deliveryTerms[0],id:48}];
  await assert.rejects(createDraft(id,"admin",data),/變更/);
  incoterms=deliveryTerms;
  assert.equal((await prepareDraft(id)).priceDiffers,false);
  clause="<p>Revised terms</p>";
  await assert.rejects(createDraft(id,"admin",data),/變更/);
  clause="<p>Equipment sales terms</p>";
  data.set("panels","2");
  await assert.rejects(createDraft(id,"admin",data),/計費片數/);
  data.delete("panels");
  data.set("manDays","-2");
  await assert.rejects(createDraft(id,"admin",data),/人日/);
  data.delete("manDays");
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
  data.set("toolQty","1");
  const attempts=await Promise.allSettled([createDraft(id,"admin",data),createDraft(id,"admin2",data)]);
  assert.equal(attempts.filter(a=>a.status==="fulfilled").length,1);
  assert.equal(writes.length,1);
  const [vals]=writes[0].vals_list;
  assert.equal(vals.sale_order_template_id,false);
  assert.equal(vals.incoterm,47);
  assert.equal(vals.incoterm_location,"Taiwan");
  assert.match(vals.order_line.at(-1)[2].name,/JB Removal Tool: DDP/);
  assert.equal(vals.note,clause);
  assert.equal(vals.validity_date,new Date(Date.now()+21*86400000).toISOString().slice(0,10));
  assert.equal(vals.payment_term_id,33);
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
  await assert.rejects(createDraft(tbp,"admin",trial),/回收許可/);
  trial.set("permit","yes");
  trial.set("days","181");
  await assert.rejects(createDraft(tbp,"admin",trial),/180/);
  trial.set("days","90");
  trial.set("deposit","500");
  trial.set("panels","2.5");
  await assert.rejects(createDraft(tbp,"admin",trial),/計費片數/);
  trial.set("panels","150");
  trial.set("manDays","2.5");
  trial.set("fees","1");
  status=403;
  await assert.rejects(createDraft(tbp,"admin",trial),/拒絕/);
  assert.equal((await quoteCase(tbp)).pendingDraft,false);
  status=200;
  staff={adminRole:"sales",oid:"operator"};
  await assert.rejects(submitDraft(tbp,"",trial),/redirect/);
  const items = writes.at(-1).vals_list[0].order_line;
  assert.equal(items.length,5);
  assert.equal(writes.at(-1).vals_list[0].payment_term_id,34);
  assert.deepEqual(items.slice(0,-1).map(([,,v])=>[v.product_id,v.product_uom_qty,v.price_unit]),[[1,2,1000],[2,2,50],[4,2.5,500],[5,150,5]]);
  assert.match(items.at(-1)[2].name,/90 days.*500.00[\s\S]*5.00 per panel/);
  const lost=await insert();
  const pending=await form(lost);
  status=0;
  await assert.rejects(createDraft(lost,"admin",pending),/待核對/);
  assert.equal((await quoteCase(lost)).pendingDraft,true);
  await assert.rejects(createDraft(lost,"admin",pending),/待核對/);
  assert.equal(writes.length,4);
  existing=[{id:88,name:"S88",state:"draft"}];
  assert.equal((await prepareDraft(lost)).existing.id,88);
  existing=[];
  const basic=await insert();
  await sql`UPDATE pv_equipment_mou_acceptances SET document=jsonb_set(document,'{input,configuration}','"basic"') WHERE id=${basic}`;
  const standard=await prepareDraft(basic);
  assert.deepEqual(standard.lines.map(i=>i.id),[6]);
  assert.equal(standard.source.trial,false);
  assert.equal(standard.usage.price,5);
  status=200;
  const fromStandard = await insert();
  const changed = await form(fromStandard);
  const {lineCents,equipmentComparison} = require("../lib/equipment-quote.ts");
  assert.equal(lineCents({price:5,quantity:1},12.5),438);
  assert.equal(lineCents({price:500,quantity:1.25},10),56250);
  assert.equal(lineCents({price:3500,quantity:1},100),0);
  // Both lines have half-cent remainders. Odoo rounds each before summing.
  assert.equal(lineCents({price:500,quantity:1.25},12.5) + lineCents({price:5,quantity:21},12.5),63876);
  assert.equal(equipmentComparison([{price:2000,quantity:2}],50,{currency:"USD",msrp:2000}).priceDiffers,false);
  for (const [field,value,reason] of [
    ["machine","5",/品項/],["machine","999",/品項/],["quantity","0",/數量/],["quantity","2.5",/數量/],
    ["plusQty","-1",/數量/],["toolQty","10001",/數量/],["discount","-1",/折扣/],["discount","100.01",/折扣/],
    ["discount","1.333",/折扣/],["discount","NaN",/折扣/]
  ]) {
    const saved = changed.get(field);
    changed.set(field,value);
    await assert.rejects(createDraft(fromStandard,"admin",changed),reason);
    if (saved === null) changed.delete(field); else changed.set(field,saved);
  }
  changed.set("purchaseMode","invalid");
  await assert.rejects(createDraft(fromStandard,"admin",changed),/交易方式/);
  changed.set("purchaseMode","tbp");
  changed.set("payment_term_id","33");
  await assert.rejects(createDraft(fromStandard,"admin",changed),/回收許可/);
  changed.set("permit","yes");
  changed.set("days","20");
  changed.set("deposit","75");
  changed.set("panels","10");
  changed.set("plusQty","3");
  changed.set("discount","7.25");
  changed.set("remarks","a".repeat(2001));
  await assert.rejects(createDraft(fromStandard,"admin",changed),/備註/);
  changed.set("remarks","  Line one\r\nLine two  ");
  await createDraft(fromStandard,"admin",changed);
  const toTrial = writes.at(-1).vals_list[0];
  assert.equal(toTrial.payment_term_id,34);
  assert.equal(toTrial.incoterm,47);
  assert.equal(toTrial.incoterm_location,"Taiwan");
  assert.deepEqual(toTrial.order_line.at(-1)[2],{display_type:"line_note",name:"Line one\nLine two"});
  assert.deepEqual(toTrial.order_line.slice(0,-2).map(([,,v])=>[v.product_id,v.product_uom_qty,v.discount]),
    [[1,2,7.25],[2,3,7.25],[5,10,7.25]]);
  assert.match(toTrial.order_line.at(-2)[2].name,/5.00 per panel before discount/);
  const fromTrial = await insert(true);
  const sale = await form(fromTrial);
  sale.set("purchaseMode","standard");
  sale.set("payment_term_id","34");
  sale.set("panels","2");
  await assert.rejects(createDraft(fromTrial,"admin",sale),/計費片數/);
  sale.delete("panels");
  sale.set("remarks","Standard note");
  sale.set("incoterm","CIF");
  sale.set("incoterm_location","  Genoa, Italy  ");
  sale.set("machine","6");
  sale.set("quantity","3");
  sale.delete("plusQty");
  sale.set("toolQty","2");
  sale.set("discount","12.50");
  for (const ids of [["6"], ["1","1"], ["2"], ["999"]]) {
    sale.delete("referenceMachine");
    for (const id of ids) sale.append("referenceMachine",id);
    await assert.rejects(createDraft(fromTrial,"admin",sale),/參考機型/);
  }
  sale.delete("referenceMachine");
  sale.append("referenceMachine","7");
  sale.append("referenceMachine","1");
  sale.set("referenceQuantity","5");
  sale.set("referencePrice","1");
  await createDraft(fromTrial,"admin",sale);
  const toStandard = writes.at(-1).vals_list[0];
  assert.equal(toStandard.payment_term_id,33);
  assert.equal(toStandard.incoterm,51);
  assert.equal(toStandard.incoterm_location,"Genoa, Italy");
  assert.deepEqual(toStandard.order_line.slice(0,-2).map(([,,v])=>[v.product_id,v.product_uom_qty,v.price_unit,v.discount]),
    [[6,3,150,12.5],[3,2,3,12.5],[7,0,120,0],[1,0,1000,0]]);
  assert.match(toStandard.order_line[2][2].name,/Economic .*reference only/);
  assert.match(toStandard.order_line[3][2].name,/Premium .*reference only/);
  assert.equal(toStandard.order_line.at(-1)[2].name,"Standard note");
  assert.doesNotMatch(JSON.stringify(toStandard.order_line),/trial|TBP|deposit/i);
  assert.match(toStandard.order_line.at(-2)[2].name,/Standard sales.*[\s\S]*50\/35\/15/);
  partners=[];
  customerTimeout=true;
  customerForm.set("version",(await prepareDraft(basic)).version);
  await assert.rejects(createCustomer(basic,"admin",customerForm),/待核對/);
  await assert.rejects(createCustomer(basic,"admin",customerForm),/待核對/);
  assert.equal(partnerWrites.length,3);
  console.log("Odoo draft tests passed: roles, customer, price, duplicate protection, TBP, rejections and reconciliation.");
}
main().finally(()=>db.close()).catch(e=>{console.error(e);process.exitCode=1;});
