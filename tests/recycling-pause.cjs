const assert = require("node:assert/strict");
const Module = require("node:module");
require("./helpers/typescript.cjs");

delete process.env.NEXT_PUBLIC_RECYCLING_ESTIMATES;
let staff = null;
let pricingReads = 0;
let writes = 0;
const load = Module._load;
Module._load = function (id, ...args) {
  if (id.endsWith("/auth/microsoft")) return { staffSession: async () => staff };
  if (id.endsWith("/pricing/store")) return { activePricing: async () => {
    pricingReads++;
    return { version: "test" };
  } };
  if (id.endsWith("/delivery/limits")) return { limit: async () => true };
  if (id.endsWith("/delivery/quotations")) return { createQuotation: async (lines, contact, staffPrepared) => {
    assert.equal(staffPrepared, true);
    writes++;
    return { recordId: "test" };
  } };
  if (id.endsWith("/db/client")) return { database() { throw Error("unexpected database access"); } };
  return load.call(this, id, ...args);
};
const pricing = require("../app/api/pricing/route.ts");
const estimates = require("../app/api/estimates/route.ts");
const quotations = require("../app/api/quotations/route.ts");
Module._load = load;

const origin = "http://localhost";
const getPricing = () => pricing.GET(new Request(origin + "/api/pricing/"));
function post(path, body) {
  return new Request(origin + "/api/" + path + "/", {
    method: "POST",
    headers: { origin, host: "localhost", "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}
async function paused(response) {
  assert.equal(response.status, 503);
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.deepEqual(await response.json(), { error: "estimates_paused" });
}
(async () => {
  const quote = { lines: [], contact: { name: "", company: "", email: "", phone: "" } };
  const staffQuote = () => quotations.POST(post("quotations", { ...quote, staffPrepared: true }));
  await paused(await getPricing());
  await paused(await estimates.POST(post("estimates", {})));
  await paused(await quotations.POST(post("quotations", quote)));
  assert.equal((await staffQuote()).status, 403);
  staff = { adminRole: "other" };
  await paused(await getPricing());
  assert.equal((await staffQuote()).status, 403);
  assert.equal(pricingReads, 0);
  assert.equal(writes, 0);

  for (const adminRole of ["admin", "sales", "viewer"]) {
    staff = { adminRole };
    assert.equal((await getPricing()).status, 200);
    await paused(await quotations.POST(post("quotations", quote)));
    assert.equal((await staffQuote()).status, 201);
  }
  assert.equal(pricingReads, 3);
  assert.equal(writes, 3);
  console.log("Public estimates paused. Staff pricing and quoting available.");
})().catch(error => { console.error(error); process.exitCode = 1; });
