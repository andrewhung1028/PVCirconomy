const assert = require("node:assert/strict");
const base = process.env.PV_TEST_BASE_URL || "http://localhost:3115";

async function check(path, status, target) {
  const response = await fetch(new URL(path, base), { method:"GET", redirect:"manual" });
  await response.body?.cancel();
  assert.equal(response.status, status, path);
  if (target) {
    assert.ok(response.headers.has("location"), path);
    assert.equal(new URL(response.headers.get("location"), base).href, new URL(target, base).href, path);
  }
}

(async () => {
  for (const path of ["/about", "/about/"]) {
    await check(path, 301, "/about-us/");
    await check(path+"?utm_source=referral&campaign=test", 301, "/about-us/?utm_source=referral&campaign=test");
  }
  await check("/about-us/", 200);
  await check("/about-us", 308, "/about-us/");
  await check("/solutions/inquiry?topic=offtake", 308, "/solutions/inquiry/?topic=offtake");
  await check("/solutions/inquiry/?topic=offtake", 200);
  await check("/api/delivery/settings", 308, "/api/delivery/settings/");
  await check("/contact/", 308, "/support/");
  await check("/investor/", 200);
  await check("/pv-circulator/?market=EU", 200);
  console.log("About redirects are direct permanent 301s. Query strings, other slash rules and public pages passed.");
})().catch(error => { console.error(error); process.exitCode=1; });
