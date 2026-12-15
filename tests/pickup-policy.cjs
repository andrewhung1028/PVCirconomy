const assert = require("node:assert/strict"),
  ts = require("typescript"),
  fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pv-pickup-policy-"));
try {
  for (const name of [
    "pickup",
    "pickup-cargo",
    "panel-weight",
    "pricing-rules",
    "recycling-quote",
    "batch-quote",
  ])
    fs.writeFileSync(
      path.join(dir, name + ".js"),
      ts.transpileModule(
        fs.readFileSync(path.join(__dirname, "../lib", name + ".ts"), "utf8"),
        {
          compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2022,
          },
        },
      ).outputText,
    );
  const p = require(path.join(dir, "pickup.js")),
    { cargoTotals } = require(path.join(dir, "pickup-cargo.js")),
    { initialRules } = require(path.join(dir, "pricing-rules.js")),
    { lineQuote, batchTotals, newQuoteLine } = require(
      path.join(dir, "batch-quote.js"),
    );
  const limits = {
    trailerMinimumPanels: 500,
    truckMaxWeightLb: 11000,
    trailerMaxWeightLb: 43000,
    truckInteriorLengthIn: 312,
    truckInteriorWidthIn: 96,
    trailerInteriorLengthIn: 630,
    trailerInteriorWidthIn: 99,
    maxPanelsPerPallet: 30,
    panelThicknessMm: 35,
    palletTareLb: 68,
  };
  const line = {
    ...newQuoteLine(),
    quantity: "100",
    watts: "350",
    construction: "glass-backsheet",
    scale: "trailer",
  };
  assert.equal(lineQuote(line, initialRules, limits).total, 1125);
  assert.equal(lineQuote(line, initialRules, limits).unit, "panel");
  assert.equal(line.scale, "trailer");
  assert.equal(
    lineQuote({ ...line, quantity: "500" }, initialRules, limits).unit,
    "lb",
  );
  assert.equal(
    lineQuote(line, initialRules, p.defaultTransportLimits).unit,
    "panel",
  );
  assert.equal(
    batchTotals(
      [
        { ...line, quantity: "300" },
        { ...line, quantity: "250" },
      ],
      initialRules,
      limits,
    ).prices.every((x) => x.unit === "lb"),
    true,
  );
  const panels400 = cargoTotals(
    [{ ...line, quantity: "480", watts: "400", construction: "unknown" }],
    { ...initialRules, unknownGramsPerWatt: 55 },
    undefined,
    limits,
  );
  assert.equal(panels400.estimatedPalletCount, 16);
  assert.equal(
    p.requiredVehicles(panels400, "truck", limits).count,
    3,
  );
  assert.equal(
    p.requiredVehicles(panels400, "trailer", limits).count,
    1,
  );
  assert.equal(
    p.capacityFits(panels400, [{ vehicle: "trailer", count: 1 }], limits),
    true,
  );
  assert.equal(
    p.capacityFits(panels400, [{ vehicle: "truck", count: 2 }], limits),
    false,
  );
  const ready = {
    ...p.defaultPickupDetails,
    removed: true,
    properlyPacked: true,
    dock: true,
    forklift: true,
    customerLoads: true,
    grossWeightLb: 5000, palletCount: 4, lengthIn: 72, widthIn: 40, heightIn: 48,
  };
  assert.equal(p.validPickup(ready), true);
  assert.equal(p.validPickup({ ...ready, workers: 1.5 }), false);
  assert.equal(p.pickupCharges(ready, p.defaultPickupFees).knownTotal, 0);
  assert.equal(p.pickupCharges(ready, p.defaultPickupFees).pending.length, 0);
  const unpacked = {
    ...ready,
    properlyPacked: false,
    packingHelp: true,
    workers: 2,
    laborHours: 3,
    palletCount: 2,
  };
  const costs = p.pickupCharges(unpacked, {
    ...p.defaultPickupFees,
    packingPerPallet: 10,
    materialsPerPallet: 5,
    handlingMinimum: 100,
    laborPerPersonHour: 50,
  });
  assert.equal(costs.knownTotal, 320);
  assert.deepEqual(costs.items.map(i => i.key), ["packing", "handling"]);
  assert.deepEqual(p.normalizePickupFees({ packingPerPallet: 10, materialsPerPallet: 5 }),
    { ...p.defaultPickupFees, packingPerPallet: 10 });
  assert.deepEqual(p.pickupCharges(unpacked, p.defaultPickupFees).pending, ["Palletizing / packing", "Manual handling"]);
  assert.equal(costs.pending.length, 0);
  assert.equal(
    p
      .pickupCharges({ ...unpacked, laborHours: null }, p.defaultPickupFees)
      .items.find((x) => x.key === "handling").amount,
    null,
  );
  assert.equal(p.validPickup(p.defaultPickupDetails), false);
  assert.deepEqual(p.pickupCharges(p.defaultPickupDetails, p.defaultPickupFees).items, []);
  for (const key of ["customerLoads", "palletCount"]) {
    assert.equal(p.validPickup({ ...ready, [key]: null }), false);
  }
  const optional = ["grossWeightLb", "lengthIn", "widthIn", "heightIn"];
  for (const key of optional) {
    for (const value of [0, -5, NaN, Infinity, 1000001, "10"])
      assert.equal(p.validPickup({ ...ready, [key]: value }), false);
    assert.ok(p.validPickup({ ...ready, [key]: undefined }));
  }
  const shipment = [{ ...line, mode:"dimensions", length:"1680", width:"837", dimensionUnit:"mm", quantity:"390" }];
  for (let mask = 0; mask < 16; mask++) {
    const details = { ...ready, palletCount:13, grossWeightLb:15000, lengthIn:68, widthIn:35, heightIn:47 };
    optional.forEach((key, bit) => { if (mask & (1 << bit)) details[key] = null; });
    assert.ok(p.validPickup(details));
    const load = cargoTotals(shipment, initialRules, details, limits);
    assert.equal(load.pallets.length,13);
    assert.equal(load.pallets[0].lengthIn,details.lengthIn ?? 1680/25.4);
    assert.equal(load.pallets[0].widthIn,details.widthIn ?? 837/25.4);
    assert.equal(load.pallets[0].heightIn,details.heightIn ?? 30*35/25.4);
    assert.equal(load.weightLb,details.grossWeightLb ?? load.estimatedWeightLb + 13*limits.palletTareLb);
    assert.ok(p.capacityFits(load,[{vehicle:"trailer",count:1}],limits));
  }
  const noMeasurements = { ...ready, palletCount:15, lengthIn:null, widthIn:null, heightIn:null, grossWeightLb:null };
  const morePallets = cargoTotals(shipment, initialRules, noMeasurements, limits);
  assert.equal(morePallets.pallets.length,15);
  assert.equal(morePallets.weightLb,morePallets.estimatedWeightLb + 15*limits.palletTareLb);
  for (const override of [{grossWeightLb:43001}, {lengthIn:700}, {widthIn:700}]) {
    const over = cargoTotals(shipment, initialRules, { ...noMeasurements,...override }, limits);
    assert.equal(p.capacityFits(over,[{vehicle:"trailer",count:1}],limits),false);
  }
  const automatic = p.applyPickupRules({ ...unpacked, dock: false, forklift: false });
  assert.ok(p.validPickup(automatic));
  assert.ok(automatic.packingHelp && automatic.liftgate && !automatic.carryingHelp);
  assert.equal(p.validPickup({ ...automatic, packingHelp: false }), false);
  assert.equal(p.validPickup({ ...automatic, liftgate: false }), false);
  assert.equal(p.validPickup({ ...automatic, workers: null }), false);
  assert.equal(p.validPickup({ ...automatic, laborHours: null }), false);
  assert.equal(p.validPickup({ ...ready, customerLoads: false }), false);
  assert.equal(p.validPickup({ ...ready, residential: true }), false);
  for (const dock of [false, true]) {
    for (const forklift of [false, true]) {
      const d = { ...ready, dock, forklift };
      const needsHelp = !dock && !forklift;
      const quote = p.pickupCharges(d, { ...p.defaultPickupFees, liftgate: 75 });
      assert.deepEqual(quote.items.map(i => i.key), needsHelp ? ["liftgate"] : []);
      assert.equal(quote.knownTotal, needsHelp ? 75 : 0);
      assert.equal(quote.pending.some(text => text.includes("Liftgate")), needsHelp);
      assert.equal(p.applyPickupRules(d).liftgate, needsHelp);
    }
  }
  const load = { ...ready, customerLoads: false, palletCount: 10 };
  const time = d => p.suggestPickupLabor(d, 300, 10)?.laborHours;
  assert.equal(time(ready), undefined);
  const packing = { ...ready, properlyPacked: false };
  assert.equal(p.suggestPickupLabor(packing, 1, 1).personMinutes, 1);
  const packingPlan = p.suggestPickupLabor(packing, 300, 10);
  assert.equal(packingPlan.personMinutes, 300);
  assert.equal(packingPlan.laborHours, 2.5);
  for (const workers of [1, 2, 4]) {
    assert.equal(p.pickupHoursPerWorker(packingPlan.personMinutes, workers), 5 / workers);
  }
  // Moving pallets uses the actual count when supplied, regardless of panel quantity.
  const move = { ...ready, carryingHelp: true, palletCount: null };
  assert.equal(time(move), 1.67);
  assert.equal(time({ ...move, palletCount: 12 }), 2);
  assert.equal(p.suggestPickupLabor(move, 390, 13).personMinutes, 260);
  assert.equal(p.suggestPickupLabor({ ...move, palletCount: 12 }, 390, 13).laborHours, 2);
  assert.equal(time({ ...ready, residential: true }), 0.67);
  assert.equal(time({ ...ready, carryingHelp: true, residential: true }), 0.67);
  assert.equal(time(load), 0.84);
  assert.equal(time({ ...load, liftgate: true }), 1.67);
  assert.equal(time({ ...load, palletCount: 12 }), 1);
  assert.equal(time({ ...load, dock: false, forklift: false }), 1.67);
  assert.equal(time({ ...load, dock: false, forklift: false, customerLoads: true }), undefined);
  assert.equal(time({ ...load, dock: false, forklift: false, customerLoads: null }), 1.67);
  assert.equal(time({ ...load, dock: false, forklift: false, residential: true, properlyPacked: false }), 5.84);
  const site = p.applyPickupRules({ ...load, dock: false, forklift: false, palletCount: 13 });
  const rates = { ...p.defaultPickupFees, handlingMinimum: 1000, laborPerPersonHour: 50 };
  for (const [packed, carry, expectedHours, expectedFee] of [
    [true, false, 2.17, 1000], [false, false, 5.42, 1000], [false, true, 7.59, 1000],
  ]) {
    const job = p.applyPickupRules({ ...site, properlyPacked: packed, carryingHelp: carry });
    const { workers, laborHours, personMinutes } = p.suggestPickupLabor(job, 390, 13);
    assert.equal(personMinutes, (packed ? 0 : 390) + (carry ? 260 : 0) + 260);
    assert.equal(laborHours, expectedHours);
    const charges = p.pickupCharges({ ...job, workers, laborHours }, rates).items;
    assert.equal(charges.find(item => item.key === "handling").amount, expectedFee);
  }
  const equipmentRates = { ...rates, liftgate: 207, packingPerPallet: 100 };
  const selfLoaded = p.applyPickupRules({ ...site, customerLoads: true, workers: 2, laborHours: 4, palletCount: 24 });
  assert.ok(p.validPickup(selfLoaded));
  assert.equal(selfLoaded.workers, null);
  assert.equal(selfLoaded.laborHours, null);
  const equipmentOnly = p.pickupCharges(selfLoaded, equipmentRates);
  assert.deepEqual(equipmentOnly.items.map(item => item.key), ["liftgate"]);
  assert.equal(equipmentOnly.knownTotal, 207);
  assert.equal(p.pickupEquipmentNote(equipmentOnly.items), null);
  for (const customerLoads of [true, false]) {
    const job = { ...selfLoaded, customerLoads, carryingHelp: true };
    const { workers, laborHours, work } = p.suggestPickupLabor(job, 390, 13);
    assert.deepEqual(work, customerLoads ? ["carrying"] : ["carrying", "loading"]);
    assert.equal(laborHours, customerLoads ? 4 : 8);
    const pickup = { ...job, workers, laborHours };
    assert.equal(p.handlingCost(pickup, equipmentRates).hourlyCost, customerLoads ? 400 : 800);
    assert.equal(p.pickupCharges(pickup, equipmentRates).knownTotal, 1207);
  }
  const largerJob = p.applyPickupRules({ ...site, properlyPacked: false, carryingHelp: true, palletCount: 28 });
  const crew = p.suggestPickupLabor(largerJob, 840, 28);
  assert.equal(crew.laborHours, 16.34);
  const largerQuote = p.pickupCharges({ ...largerJob, workers: crew.workers, laborHours: crew.laborHours }, rates);
  assert.equal(largerQuote.items.find(item => item.key === "handling").amount, 1634);
  for (const [wrapped, strapped] of [[true, false], [false, true], [true, true], [false, false]]) {
    for (const palletized of [true, false]) {
      const legacy = p.applyPickupRules({ ...ready, palletized, wrapped, strapped });
      assert.equal(legacy.properlyPacked, palletized && (wrapped || strapped));
      assert.equal(legacy.packingHelp, !legacy.properlyPacked);
    }
  }
  const home = p.applyPickupRules({ ...ready, residential: true, workers: 2, laborHours: 1 });
  assert.ok(home.carryingHelp && p.validPickup(home));
  const services = input => p.pickupCharges(input, p.defaultPickupFees).items.map(i => i.key);
  assert.deepEqual(services(home), ["handling", "residential"]);
  assert.deepEqual(services({ ...unpacked, residential: true, dock: false, forklift: false }),
    ["packing", "handling", "liftgate", "residential"]);
  console.log(
    "Passed: trailer eligibility, 400 W pallet planning, floor layout, gross-weight loading, packing/labor and liftgate review.",
  );
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
