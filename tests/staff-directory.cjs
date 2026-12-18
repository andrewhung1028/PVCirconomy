// Exercise the same SQL as Neon against an isolated PostgreSQL database.
const assert = require("node:assert/strict");
const Module = require("node:module");
const { PGlite } = require("@electric-sql/pglite");
require("./helpers/typescript.cjs");
const db = new PGlite();
const sql = (parts, ...values) => {
  const text = parts.reduce((s, part, i) => s + part + (i < values.length ? "$" + (i+1) : ""), "");
  const run = async client => (await client.query(text, values)).rows;
  return {run, then: (resolve, reject) => run(db).then(resolve, reject)};
};
sql.transaction = statements => db.transaction(async tx => {
  for (const q of statements) await q.run(tx);
});
const load = Module._load;
let staff;
Module._load = function(name, ...args) {
  if (name === "server-only") return {};
  if (name.endsWith("/db/client")) return { database: () => sql };
  if (name.endsWith("/auth/microsoft")) return { staffSession: async () => staff };
  if (name === "next/navigation") return { notFound: () => { throw Error("404"); }, redirect: () => { throw Error("redirect"); } };
  return load.call(this, name, ...args);
};
const {effectiveRole, staffDirectory, setStaffRole} = require("../server/auth/staff-directory.ts");
const {roleCanAccess, canQuoteEquipment, canReadWorkspaceInquiries} = require("../server/auth/roles.ts");
const {saveUser} = require("../app/admin/system/users/actions.ts");
Module._load = load;
process.env.DATABASE_URL = "test-only";
const admin = {email:"andrew@pvcirconomy.com",oid:"actor",adminRole:"admin"};
const sales = {email:"emily.cheng@pvcirconomy.com",oid:"sales",adminRole:"sales"};
const target = "new.user@tsgc.com.tw";
async function test() {
  assert.equal(await effectiveRole(sales.email.toUpperCase()), "sales");
  assert.equal(await effectiveRole("emily.cheng@tsgc.com.tw"), "viewer");
  assert.equal(await effectiveRole(target),"denied");
  assert.equal((await staffDirectory()).users.length,5);
  for (const resource of ["system","pricing","delivery","equipment","communications"])
    assert.equal(roleCanAccess("sales",resource),false);
  assert.equal(roleCanAccess("sales","orders","POST"),false);
  assert.equal(roleCanAccess("sales","inquiries"),true);
  assert.equal(canQuoteEquipment("viewer"),false);
  assert.equal(canQuoteEquipment("sales"),true);
  const form = new FormData();
  for (const [k,v] of Object.entries({role:"admin",revision:"0",email:target})) form.set(k,v);
  for (staff of [null,sales,{adminRole:"viewer"},{adminRole:"denied"}]) await assert.rejects(saveUser("",form),/404/);
  staff=admin;
  assert.match(await saveUser("",form),/完整管理權限/);
  assert.equal(await setStaffRole(sales,target,"admin",0),"conflict");
  assert.equal(await setStaffRole(admin,admin.email.toUpperCase(),"denied",1),"self");
  for (const bad of ["x@tsgc.com.tw.example","@pvcirconomy.com","a@@tsgc.com.tw","a@example.org"])
    assert.equal(await setStaffRole(admin,bad,"admin",0),"invalid");
  assert.equal(await setStaffRole(admin,target,"owner",0),"invalid");
  assert.equal(await setStaffRole(admin,target,"sales",0),"saved");
  assert.equal(await setStaffRole(admin,target.toUpperCase(),"admin",0),"conflict");
  assert.equal(await effectiveRole(target),"sales");
  const results = await Promise.all(["viewer","admin"].map(role=>setStaffRole(admin,target,role,1)));
  assert.deepEqual(results.sort(),["conflict","saved"]);
  assert.equal(await setStaffRole(admin,sales.email,"denied",1),"saved");
  assert.equal(await effectiveRole(sales.email),"denied");
  assert.equal(canReadWorkspaceInquiries(sales.email,await effectiveRole(sales.email)),false);
  const {events}=await staffDirectory();
  assert.equal(events.length,3);
  assert.equal(events[0].actor,admin.email);
  assert.equal(events[0].before,"sales");
  assert.equal(events[0].after,"denied");
  assert.equal(await setStaffRole(admin,sales.email,"sales",2),"saved");
  await db.exec("ALTER TABLE pv_staff_roles RENAME COLUMN role TO missing");
  await assert.rejects(effectiveRole(admin.email));
  console.log("Staff roles passed: provisioning, grant, scope, revocation, stale edits, authorization and audit");
}
test().finally(()=>db.close()).catch(e=>{console.error(e);process.exitCode=1});
