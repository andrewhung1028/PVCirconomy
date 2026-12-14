const assert = require("node:assert/strict");
require("./helpers/typescript.cjs");
const { previousMonthEnd, parseSilver, parseWestmetall, parseSilicon, refreshMetalPrices,
  monthlyPrices, applyMarketPrices } = require("../server/metal-prices/service.ts");
const { seededOurSolutionData: us } = require("../lib/our-solution-data.ts");
const { seededJapanOurSolutionData: jp } = require("../lib/our-solution-japan-data.ts");
const { pricedBusinessCase } = require("../lib/business-case/master-data.ts");
const { japanBusinessCaseProfile } = require("../lib/business-case/japan-profile.ts");
const { fallback } = require("../lib/business-case/fallback.ts");
const { marketValues } = require("../app/investor/market-data.ts");
const { pricePerTonne } = require("../lib/our-solution/model.ts");

const table = (date, cash, three) => '<tr><td>'+date+'</td><td>'+cash+'</td><td>'+three+'</td></tr>';
const smm = (renew_date, average, unit = "USD/tonne") =>
  JSON.stringify({ product_id: "201812270002", low: "1000", average, unit, renew_date });
const now = new Date("2027-03-01T01:00:00Z");
const end = "2027-02-28";
const close = "2027-02-26"; // Friday
const html = table("1. March 2027", 4000, 14000) + table("25.02.2027", 2900, 12500)
  + table("26. February 2027", "3,184.50", "13,210.00");
const history = [smm("2027-03-01", "1550"), smm(close, "1450.5"), smm("2027-02-25", "1400")];

(async () => {
  assert.equal(previousMonthEnd(new Date("2026-12-31T15:59:59Z")), "2026-11-30");
  assert.equal(previousMonthEnd(new Date("2026-12-31T16:00:00Z")), "2026-12-31");
  assert.equal(previousMonthEnd(new Date("2028-03-01T00:00:00Z")), "2028-02-29");
  assert.equal(previousMonthEnd(now), end);
  assert.throws(() => parseSilver({ date: "2027-02-30", xag: { usd: 45 } }));
  assert.throws(() => parseSilver({ date: close, xag: { usd: "45" } }));
  assert.deepEqual(parseWestmetall(html, "Copper", end), { price: 13210, as_of: close });
  assert.deepEqual(parseWestmetall(html, "Aluminium", end), { price: 3184.5, as_of: close });
  assert.throws(() => parseWestmetall(table("1.02.2027", 3000, 13000), "Copper", end));
  assert.deepEqual(parseSilicon(JSON.stringify(history), end), { price: 1450.5, as_of: close });
  assert.throws(() => parseSilicon(smm(close, "9123", "yuan/tonne"), end));
  assert.throws(() => parseSilicon(smm(close, "1450").replace("201812270002", "different"), end));
  const db = [], calls = [];
  const store = { latest: async () => db, save: async rows => db.push(...rows) };
  const good = async (url, opts) => {
    calls.push(url);
    assert.ok(opts.signal instanceof AbortSignal);
    if (url.includes("xag")) return Response.json({ date: close, xag: { usd: 45.5 } });
    if (url.includes("metal.com/")) return new Response(history.join(","));
    return new Response(html);
  };
  const refresh = (fetcher = good) => refreshMetalPrices(store, fetcher, now);
  const first = await refresh(async (url, opts) => {
    if (url.includes("xag")) return Response.json({ date: "2027-03-01", xag: { usd: 46 } });
    return good(url, opts);
  });
  assert.equal(first.updated, 3);
  assert.equal(monthlyPrices(db, end).Silver.asOf, "2026-11-30");
  const bad = await refresh(async () => Response.json({ date: close, xag: { usd: 99999 } }));
  assert.match(bad.status.Silver, /rejected/);
  const retry = await refresh(async (url, opts) => {
    if (url.includes("jsdelivr")) throw Error("offline");
    return good(url, opts);
  });
  assert.equal(retry.updated, 1);
  assert.equal(calls.length, 4);
  assert.ok(calls.some(url => url.includes("2027-02-26.currency-api.pages.dev")));
  assert.ok(calls.some(url => url.includes("year=2027")));
  assert.ok(db.every(row => row.month_end === end && row.as_of === close));
  assert.equal((await refresh()).skipped, true);
  assert.equal(calls.length, 4);
  const next = await refreshMetalPrices(store, async () => { throw Error("offline"); }, new Date("2027-04-02"));
  assert.equal(next.updated, 0);
  assert.equal(monthlyPrices(db, "2027-03-31").Silver.asOf, close);
  assert.equal(monthlyPrices(db, "2027-01-31").Silver.asOf, "2026-11-30");

  const usd = monthlyPrices(db, end);
  const japan = applyMarketPrices(jp, usd);
  const jpy = pricedBusinessCase(japanBusinessCaseProfile(jp).data, usd, jp);
  const american = pricedBusinessCase(fallback, usd);
  const fleet = marketValues(us, usd).markets[0];
  for (const [metal, price] of Object.entries(usd)) {
    const code = metal === "Aluminium" ? "ALUMINUM" : metal.toUpperCase();
    const usPrice = pricePerTonne(price.price, price.unit, us);
    assert.equal(american.materials.find(m => m.code === code).benchmarkPrice, usPrice);
    const label = metal === "Aluminium" ? "Aluminum" : metal;
    const row = fleet.rows.find(m => m.label === label);
    assert.equal(row.value, usPrice * row.tonnes);
    assert.equal(japan[metal].price, price.price * jp.meta.localPerUSD);
    assert.equal(jpy.materials.find(m => m.code === code).benchmarkPrice,
      pricePerTonne(japan[metal].price, japan[metal].unit, jp));
  }
  assert.equal(usd.Glass.price, 160);
  assert.equal(usd.Silver.price, 45.5);
  assert.equal(fallback.materials.find(m => m.code === "GLASS").benchmarkPrice, 80);
  const { GET } = require("../app/api/cron/metal-prices/route.ts");
  process.env.CRON_SECRET = "test-secret";
  assert.equal((await GET(new Request("http://localhost/api/cron/metal-prices/"))).status, 401);
  assert.equal((await GET(new Request("http://localhost/api/cron/metal-prices/", { headers: { Authorization: "Bearer wrong" } }))).status, 401);
  delete process.env.CRON_SECRET;
  assert.deepEqual(require("../vercel.json").crons, [{ path: "/api/cron/metal-prices/", schedule: "0 1 * * *" }]);
  console.log("Month-end prices passed Taipei cutoffs, weekends, historical feeds, retries, retention, FX and cross-page checks.");
})().catch(error => { console.error(error); process.exit(1); });
