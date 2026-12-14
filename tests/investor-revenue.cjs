const assert = require("node:assert/strict");
require("./helpers/typescript.cjs");
const { companyMaterials, revenueByYear } = require("../app/investor/revenue-model.ts");

// Production quote on Dec 12, 2026. The 99% applies once, to the spot price.
const snapshot = companyMaterials(43.74608716, 160, 31.1034768);
assert.equal(snapshot.silverSalePrice.toFixed(4), "43.3086");
assert.deepEqual(snapshot.products.map(p => Math.round(p.tonnes * 10000) / 10), [28.5, 598.5, 43890, 1995.3]);
assert.deepEqual(snapshot.products.map(p => Math.round(p.amount * 1000)), [39683533, 7019000, 7022400, 2993000]);
assert.equal(Math.round(snapshot.perMW * 1000), 56717933);

const rows = revenueByYear([10, 10, 10, 10, 10], snapshot.perMW, 100);
assert.deepEqual(rows.map(r => r.installed), [10, 20, 30, 40, 50]);
assert.deepEqual(rows.map(r => r.supplying), [0, 10, 20, 30, 40]);
assert.ok(rows.every(r => r.annual.equipment === 1e7));
assert.deepEqual(rows.map(r => Math.round(r.annual.total)), [10000000, 66717933, 123435866, 180153799, 236871732]);
assert.equal(Math.round(rows[4].cumulative.total), 617179330);
assert.equal(rows[4].cumulative.equipment, 5e7);
assert.equal(rows[4].cumulative.total.toFixed(2), rows.reduce((total, row) => total + row.annual.total, 0).toFixed(2));
const staggered = revenueByYear([0, 3, 0, 0, 1], 1000, 50);
assert.deepEqual(staggered.map(r => r.annual.total), [0, 3000000, 150000, 150000, 1150000]);
assert.equal(revenueByYear([10, 0, 10], snapshot.perMW, 0)[2].cumulative.total, 2e7);
assert.equal(revenueByYear([0, 0], snapshot.perMW, 100)[1].cumulative.total, 0);
console.log("Investor revenue passed spot pricing, product values, five-year sales, timing and partial offtake checks.");
