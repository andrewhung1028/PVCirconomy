const assert = require("node:assert/strict");
const Module = require("node:module");
const { PGlite } = require("@electric-sql/pglite");
require("./helpers/typescript.cjs");

// Isolated PostgreSQL and mail stand-ins, even if the process has production credentials.
const db = new PGlite();
const sendLog = [];
const sql = async (parts, ...args) => (await db.query(
  parts.reduce((q, part, i) => q + part + (i < args.length ? "$" + (i+1) : ""), ""), args
)).rows;
const ip = address => new Headers({ "x-vercel-forwarded-for": address, "x-forwarded-for": "192.0.2.55" });
let originHeaders = ip("192.0.2.1");
const original = Module._load;
Module._load = function(name, parent, ...args) {
  if (name === "next/headers") return { headers: async () => originHeaders };
  if (name === "@/server/inquiry-guard") return require("../server/inquiry-guard.ts");
  if (name.endsWith("/db/client")) return { database: () => sql };
  if (name === "./store" && parent.filename.endsWith("/delivery/limits.ts")) return { initializeDelivery: async () => {} };
  if (name.endsWith("/delivery/communications")) return {
    mailConfigured: () => true,
    sendBusinessCaseMessage: async message => { sendLog.push(message); },
    sendDocumentEmail: async () => assert.fail("Unexpected document mail"),
  };
  if (name.endsWith("/equipment-mou/market")) return {
    equipmentMouMarket: async () => ({terms: {}, msrpPerLine: 100}),
  };
  if (name.endsWith("/our-solution/public-view")) return {loadSolutionOperatingData: async () => null};
  return original.call(this, name, parent, ...args);
};
process.env.AUTH_SECRET = "inquiry-test-only".repeat(3);
const { POST } = require("../app/api/equipment-mou/route.ts");
const { requestSalesContact } = require("../app/components/request-sales-contact.ts");
const { sendInquiry } = require("../app/investor/submit.ts");
const { allowInquiry } = require("../server/inquiry-guard.ts");
const { listInquirySubmissions, recordInquirySubmission } = require("../server/equipment-mou/submissions.ts");
const post = body => POST(new Request("https://pv.example/api/equipment-mou/", {
  method:"POST", headers: { origin:"https://pv.example", "content-type":"application/json", "x-vercel-forwarded-for":"192.0.2.3" },
  body:JSON.stringify(body)
}));
const form = values => {
  const data = new FormData();
  for (const [k,v] of Object.entries(values)) data.set(k,v);
  return data;
};
const quick = overrides => requestSalesContact(form({
  replyEmail:"staff@example.org", consent:"on", website:"", topic:"equipment", market:"EU", locale:"en-US", ...overrides
}));
(async () => {
  await db.exec("CREATE TABLE pv_delivery_rate_limits(bucket text PRIMARY KEY,requests integer NOT NULL,expires_at timestamptz NOT NULL)");
  const email = "customer@gmail.com";
  const input = {configuration:"basic",installationMarket:"EU",pageMarket:"EU",locale:"en-US",lines:1,
    panelsPerMonth:null,dailyHours:null,recyclingFee:null,installationSite:"Vienna",installationPostalCode:"1010"};
  const contact = {company:"Company",name:"Name",jobTitle:"",email};
  const body = {action:"review",contact,input,submission:[["email",email]]};
  assert.equal((await post({action:"record-incomplete",submission:body.submission})).status,422);
  assert.equal((await post({...body,website:"bot"})).status,400);
  assert.equal((await post({...body,submission:[...body.submission,["website","bot"]]})).status,400);
  assert.equal((await post({...body,submission:[["email","someone@example.org"]]})).status,400);
  assert.equal((await post({...body,msrp:{intent:"send"}})).status,422);
  assert.equal((await post({...body,input:{...input,installationMarket:"JP"},msrp:{intent:"verify"}})).status,400);
  assert.equal((await listInquirySubmissions()).records.length,0);
  for (const invalid of [{website:"spam"},{replyEmail:"invalid"},{consent:""},{topic:"bad"},{locale:"bad"}])
    assert.equal(await quick(invalid),"invalid");
  const investor = {name:"Name",organization:"Corp",type:"Other",email:"investor@example.org",consent:"on"};
  assert.equal(await sendInquiry(form({...investor,website:"spam"})),"error");
  assert.equal(sendLog.length,0);

  assert.equal(await quick({}),"saved");
  assert.equal(sendLog.length,1);
  assert.equal(sendLog[0].toRecipients[0].emailAddress.address,"sales@pvcirconomy.com");
  assert.equal(sendLog[0].replyTo[0].emailAddress.address,"staff@example.org");
  const [first] = (await listInquirySubmissions()).records;
  assert.equal(Object.fromEntries(first.fields).requestType,"Sales contact by email");
  assert.equal(first.verified_contact,null);
  assert.equal((await post(body)).status,200);
  const review = (await listInquirySubmissions()).records[0];
  assert.ok(review.mou_id);
  assert.equal(sendLog.length,1);
  // A successful code challenge and verification stay within the original inquiry budget.
  const work = {...body,contact:{...contact,email:"staff@demo-factory.eu"},submission:[["email","staff@demo-factory.eu"]]};
  const sent = await post({...work,msrp:{intent:"send"}});
  assert.equal(sent.status,202);
  const {challenge} = await sent.json();
  const code = sendLog.at(-1).body.content.match(/\d{6}/)[0];
  assert.equal((await post({...work,msrp:{intent:"verify",id:challenge.id,code}})).status,200);
  assert.equal((await listInquirySubmissions()).records[0].verified_contact.email,work.contact.email);
  // Atomic cap across simultaneous, distinct email addresses from a single IP.
  const allowed = await Promise.all(Array.from({length:8},(_,i)=>allowInquiry(ip("192.0.2.2"),"user"+i+"@example.org")));
  assert.equal(allowed.filter(Boolean).length,5);
  originHeaders=ip("192.0.2.2");
  assert.equal(await quick({}),"limited");
  assert.equal(await sendInquiry(form(investor)),"limited");
  assert.equal(sendLog.length,2);
  for (let i=1; i<=4; i++) {
    originHeaders = ip("198.51.100."+i);
    assert.equal(await quick({topic:"offtake",replyEmail:"a.b+"+i+"@gmail.com"}),i===4?"limited":"saved");
  }
  await db.exec("UPDATE pv_delivery_rate_limits SET expires_at=now()-interval '1 minute'");
  assert.equal(await quick({topic:"offtake",replyEmail:"ab@gmail.com"}),"saved");
  assert.equal(await sendInquiry(form(investor)),"sent");
  assert.equal(sendLog.at(-1).toRecipients[0].emailAddress.address,"investor@pvcirconomy.com");
  // Admin and Workspace consume the same paginated query. Filter before LIMIT.
  for(let n=0;n<30;n++) await recordInquirySubmission([["name","test"]],true);
  await db.exec("UPDATE pv_equipment_inquiry_submissions SET spam_marked_at=now() WHERE id % 4=0");
  const page = await listInquirySubmissions();
  assert.equal(page.records.length,25);
  const more = await listInquirySubmissions(page.older);
  const total = [...page.records,...more.records];
  assert.ok(total.length>25);
  assert.ok(total.every(r=>Number(r.id)%4!==0));
  assert.equal(new Set(total.map(r=>r.id)).size,total.length);
  console.log("Inquiry forms passed spam filtering, validation, shared IP and mailbox caps, notification, EU verification and pagination tests.");
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>db.close());
