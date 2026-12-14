const assert = require("node:assert/strict");
require("./helpers/typescript.cjs");
const { companyMaterials, revenueByYear } = require("../app/investor/revenue-model.ts");

const { monthlyPrices } = require("../server/metal-prices/service.ts");
const prices = monthlyPrices([], "2026-11-30");
const snapshot = companyMaterials(prices, 31.1034768, {
  kgPerMw: 20 * 1e6 / 300, panelsPerMw: 1e6 / 300, aluminiumShare: 0.17,
});
assert.equal(snapshot.customer.rows[2].tonnes.toFixed(2), "11.33");
assert.equal(Math.round(snapshot.customer.fees), 33333);
assert.equal(snapshot.silverSalePrice.toFixed(4), "43.8042");
assert.equal(snapshot.customer.silver.toFixed(2), (28500 / 31.1034768 * prices.Silver.price * 0.95).toFixed(2));
assert.equal(snapshot.customer.silverSalePrice.toFixed(4), "42.0344");
assert.equal(Math.round(snapshot.customer.sales), 88998);
for (const p of snapshot.products.slice(1)) {
  assert.equal(p.unitPrice, prices[p.source].price);
  assert.equal(snapshot.customer.rows.find(row => row.source === p.source).unitPrice, p.unitPrice);
}
assert.deepEqual(snapshot.products.map(p => Math.round(p.tonnes * 10000) / 10), [28.5, 598.5, 43890, 1995.3]);
assert.deepEqual(snapshot.products.map(p => Math.round(p.amount * 1000)), [40137644, 7285541, 7022400, 2979202]);
assert.equal(Math.round(snapshot.perMW * 1000), 57424787);

const rows = revenueByYear([10, 10, 10, 10, 10], snapshot.perMW, 100);
assert.deepEqual(rows.map(r => r.installed), [10, 20, 30, 40, 50]);
assert.deepEqual(rows.map(r => r.supplying), [0, 10, 20, 30, 40]);
assert.ok(rows.every(r => r.annual.equipment === 1e7));
assert.deepEqual(rows.map(r => Math.round(r.annual.total)), [10000000, 67424787, 124849575, 182274362, 239699149]);
assert.equal(Math.round(rows[4].cumulative.total), 624247874);
assert.equal(rows[4].cumulative.equipment, 5e7);
assert.equal(rows[4].cumulative.total.toFixed(2), rows.reduce((total, row) => total + row.annual.total, 0).toFixed(2));
const staggered = revenueByYear([0, 3, 0, 0, 1], 1000, 50);
assert.deepEqual(staggered.map(r => r.annual.total), [0, 3000000, 150000, 150000, 1150000]);
assert.equal(revenueByYear([10, 0, 10], snapshot.perMW, 0)[2].cumulative.total, 2e7);
assert.equal(revenueByYear([0, 0], snapshot.perMW, 100)[1].cumulative.total, 0);
console.log("Investor revenue passed spot pricing, product values, five-year sales, timing and partial offtake checks.");
