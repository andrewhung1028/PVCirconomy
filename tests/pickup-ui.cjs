const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os"),
  ts = require("typescript");
const { chromium } = require("playwright");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "pv-pickup-ui-"));
for (const n of [
  "pickup",
  "panel-weight",
  "us-timezones",
  "delivery",
  "pricing-rules",
  "recycling-quote",
  "batch-quote",
])
  fs.writeFileSync(
    path.join(temp, n + ".js"),
    ts.transpileModule(
      fs.readFileSync(path.join(__dirname, "../lib", n + ".ts"), "utf8"),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
        },
      },
    ).outputText,
  );
const { defaultDeliverySettings } = require(path.join(temp, "delivery.js")),
  { pickupCharges } = require(path.join(temp, "pickup.js")),
  { initialRules } = require(path.join(temp, "pricing-rules.js")),
  { generateQuote, batchTotals } = require(path.join(temp, "batch-quote.js"));
const base = process.env.PV_TEST_BASE_URL || "http://localhost:3115";
const limits = {
  trailerMinimumPanels: 500,
  truckMaxWeightLb: 20000,
  trailerMaxWeightLb: 43000,
  truckInteriorLengthIn: 312,
  truckInteriorWidthIn: 96,
  trailerInteriorLengthIn: 630,
  trailerInteriorWidthIn: 99,
  maxPanelsPerPallet: 30,
  panelThicknessMm: 35,
  palletTareLb: 68,
};
const rules = {
  ...initialRules,
  weightIncrement: 0.005,
  unknownGramsPerWatt: 55,
};
const pricing = {
  version: "test-pricing",
  transportVersion: "test-delivery",
  transport: limits,
  rules,
  createdAt: new Date().toISOString(),
};
const settings = {
  ...defaultDeliverySettings,
  pickupFees: {
    ...defaultDeliverySettings.pickupFees, handlingMinimum: 1000, laborPerPersonHour: 50,
    packingPerPallet: 100, materialsPerPallet: 100, liftgate: 207,
  },
  transport: limits,
  rates: {
    truck: { base: 50, perMile: 2, minimum: 100 },
    trailer: { base: 80, perMile: 3, minimum: 150 },
  },
};
const date = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
(async () => {
  const browser = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    for (const width of [1440, 390]) {
      let bundle, orderBody, emailBody, freightBody;
      const page = await browser.newPage({
        viewport: { width, height: 1100 },
        reducedMotion: "reduce",
      });
      await page.route("**/api/**", async (r) => {
        const request = r.request(),
          url = new URL(request.url()),
          p = url.pathname;
        if (p.endsWith("/auth/session/"))
          return r.fulfill({
            json: {
              configured: true,
              googleConfigured: true,
              mailConfigured: true,
              user: {
                name: "Test Customer",
                email: "customer@example.invalid",
                role: "customer",
              },
            },
          });
        if (p.endsWith("/api/pricing/")) return r.fulfill({ json: pricing });
        if (p.endsWith("/delivery/settings/"))
          return r.fulfill({
            json: { version: "test-delivery", settings, mapsConfigured: true },
          });
        if (p.endsWith("/delivery/availability/"))
          return r.fulfill({
            json: {
              timezone: settings.timezone,
              days: [
                {
                  date,
                  periods: [
                    {
                      period: "am",
                      label: "Morning",
                      availableUnits: 2,
                      truckRemaining: 2,
                      trailerRemaining: 1,
                    },
                    {
                      period: "pm",
                      label: "Afternoon",
                      availableUnits: 2,
                      truckRemaining: 2,
                      trailerRemaining: 1,
                    },
                  ],
                },
              ],
            },
          });
        if (p.endsWith("/api/quotations/")) {
          const b = request.postDataJSON(),
            document = generateQuote(b.lines, new Date(), pricing);
          document.text += "\nEmail: " + b.contact.email;
          bundle = {
            recordId: crypto.randomUUID(),
            accessToken: "test-token",
            document,
            lines: b.lines,
            pricing,
            contact: b.contact,
            processingTotal: batchTotals(b.lines, rules, limits).total,
            expiresAt: document.expires,
          };
          return r.fulfill({ status: 201, json: bundle });
        }
        if (p.endsWith("/delivery/freight/")) {
          freightBody = request.postDataJSON();
          const service = pickupCharges(freightBody.pickup, settings.pickupFees);
          return r.fulfill({
            json: {
              id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
              amount: 150 + service.knownTotal,
              distanceMiles: 10,
              expiresAt: new Date(Date.now() + 86400000).toISOString(),
              breakdown: {
                baseAmount: 150,
                services: service.items,
                pending: service.pending,
                knownSubtotal: 150 + service.knownTotal,
              },
            },
          });
        }
        if (p.endsWith("/api/recycling-orders/")) {
          orderBody = request.postDataJSON();
          return r.fulfill({
            status: 201,
            json: {
              id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
              status: "pending",
            },
          });
        }
        if (p.endsWith("/quotations/email/")) {
          emailBody = request.postDataJSON();
          return r.fulfill({ json: { ok: true } });
        }
        return r.fulfill({ status: 404, json: { error: "not_mocked" } });
      });
      const pricingLoaded = page.waitForResponse(r => r.url().includes("/api/pricing/"));
      await page.goto(base + "/recycling/", {
        waitUntil: "domcontentloaded",
      });
      await pricingLoaded;
      const pricingPanel = page.locator("#pricing"),
        delivery = page.locator("#delivery");
      await pricingPanel.getByLabel("Panel count", { exact: true }).fill("100");
      const scale = pricingPanel.getByLabel("Shipment scale", { exact: true });
      assert.equal(await scale.locator("option[value=dropoff]").count(), 0);
      await scale.selectOption("trailer");
      await pricingPanel
        .locator(".pv-batch-total strong")
        .getByText("$1,125.00", { exact: true })
        .waitFor();
      await pricingPanel
        .getByRole("button", { name: "Plan your delivery", exact: true })
        .click();
      await delivery
        .getByRole("button", { name: "Place recycling order", exact: true })
        .waitFor();
      assert.equal(
        await delivery.locator(".pv-delivery-steps li.is-reached").count(),
        1,
      );
      await delivery
        .getByLabel("Request pickup pricing", { exact: true })
        .check();
      await delivery
        .getByRole("button", { name: "Place recycling order", exact: true })
        .click();
      const vehicle = delivery.getByLabel("Batch 1 vehicle", { exact: true });
      await vehicle.waitFor();
      assert.equal(await vehicle.inputValue(), "truck");
      const dateBox = await delivery
          .getByLabel("Batch 1 date", { exact: true })
          .boundingBox(),
        vehicleBox = await vehicle.boundingBox(),
        timeBox = await delivery
          .getByLabel("Batch 1 time window", { exact: true })
          .boundingBox(),
        countBox = await delivery
          .getByLabel("Batch 1 vehicle count", { exact: true })
          .boundingBox();
      assert.ok(
        dateBox.x < vehicleBox.x && Math.abs(dateBox.y - vehicleBox.y) < 3,
      );
      assert.ok(timeBox.x < countBox.x && Math.abs(timeBox.y - countBox.y) < 3);
      assert.ok(timeBox.y > dateBox.y);
      await delivery
        .locator(".pv-booking-row")
        .first()
        .scrollIntoViewIfNeeded();
      await page.screenshot({
        path: "/tmp/pv-booking-grid-" + width + ".png",
        timeout: 10000,
      });
      await vehicle.selectOption("trailer");
      assert.equal(
        await delivery.locator(".pv-delivery-steps li.is-reached").count(),
        2,
      );
      const pickup = delivery.locator(".pv-pickup-fields");
      const choice = name => pickup.getByRole("checkbox", { name, exact: true });
      const removed = choice("Panels are removed from their installation and consolidated for pickup");
      const packed = choice("Panels are properly packed");
      const packingHelp = choice("I need palletizing or repacking assistance");
      const carrying = choice("I need help moving pallets to the loading point");
      const residential = choice("Residential pickup address");
      const dock = choice("A suitable loading dock is available");
      const liftgate = choice("Liftgate service is required");
      const forklift = choice("A suitable forklift is available");
      const customerLoads = pickup.getByLabel("Yes, we will load the truck");
      const crewLoads = pickup.getByLabel("No, we need loading assistance");
      const workers = pickup.getByLabel("Estimated handling workers");
      const hours = pickup.getByLabel("Estimated hours per worker");
      const equipmentNote = delivery.locator(".pv-freight-breakdown").getByText("PV Circonomy will bring a pallet jack for this pickup.", {exact: true});
      const details = delivery.locator(".pv-freight-breakdown");
      await removed.waitFor();
      const handling = pickup.getByRole("group", {name: "On-site handling", exact: true});
      assert.equal(await handling.getByRole("checkbox").first().isChecked(), false);
      assert.equal(await handling.locator(".pv-pickup-check").first().textContent(), "Residential pickup address");
      if (width > 960) {
        const form = await delivery.locator(".pv-booking-layout").boundingBox();
        const heading = await delivery.locator("#pv-delivery-title").boundingBox();
        assert.ok(Math.abs(form.x - heading.x) < 2);
        assert.ok(form.width > 800 && form.x + form.width <= width);
      }
      assert.equal(await pickup.locator("input:enabled").count(), 1);
      assert.equal(await pickup.locator("input:checked").count(), 0);
      assert.equal(await delivery.getByRole("button", {name: "Submit recycling order request"}).isDisabled(), true);
      await removed.check();
      assert.ok(await packed.isChecked() && await packed.isEnabled());
      assert.ok(!await packingHelp.isChecked());
      assert.equal(await equipmentNote.count(), 1);
      assert.equal(await pickup.locator("input[type=radio]:required:checked").count(), 0);
      await customerLoads.check();
      assert.ok(await liftgate.isChecked() && await liftgate.isDisabled());
      assert.equal(await workers.count(), 0);
      assert.equal(await equipmentNote.count(), 0);
      assert.equal(await details.getByText("Manual handling").count(), 0);
      assert.ok(await details.getByText("$207.00", { exact: true }).isVisible());
      await carrying.check();
      await pickup.getByLabel("Actual pallet count").fill("24");
      assert.equal(await hours.inputValue(), "4");
      assert.ok(await pickup.getByText(/Labor comes to \$400.00/).isVisible());
      assert.ok(await pickup.getByText("$1,000.00 minimum").isVisible());
      await crewLoads.check();
      assert.equal(await hours.inputValue(), "8");
      assert.ok(await pickup.getByText(/Labor comes to \$800.00/).isVisible());
      assert.ok(await pickup.getByText("$1,000.00 minimum").isVisible());
      await carrying.uncheck();
      await pickup.getByLabel("Actual pallet count").clear();
      await packed.uncheck();
      assert.ok(await packingHelp.isChecked() && await packingHelp.isDisabled());
      assert.ok(await liftgate.isChecked() && await liftgate.isDisabled());
      assert.ok(!await carrying.isChecked());
      assert.equal(await pickup.locator(".pv-pickup-dimensions input").count(), 5);
      assert.equal(await workers.inputValue(), "2");
      assert.equal(await hours.inputValue(), "1.5");
      await customerLoads.check();
      assert.equal(await hours.inputValue(), "0.84");
      await forklift.check();
      assert.ok(!await liftgate.isChecked() && await liftgate.isEnabled());
      assert.equal(await hours.inputValue(), "0.84");
      await pickup.getByText("How we estimate labor", {exact:true}).click();
      assert.ok(await pickup.getByText(/100 person-minutes in total/).isVisible());
      await workers.fill("1");
      assert.equal(await hours.inputValue(), "1.67");
      assert.ok(await pickup.getByText(/100 person-minutes in total/).isVisible());
      await pickup.getByRole("button", { name: "Use suggested estimate" }).click();
      await pickup.getByText("How we estimate labor", {exact:true}).click();
      await forklift.uncheck();
      assert.ok(await liftgate.isChecked() && await liftgate.isDisabled());
      await residential.check();
      assert.ok(await carrying.isChecked() && await carrying.isDisabled());
      assert.equal(await hours.inputValue(), "1.5");
      await crewLoads.check();
      assert.equal(await hours.inputValue(), "2.17");
      await pickup.getByText("How we estimate labor", {exact:true}).click();
      assert.ok(await pickup.getByText(/Packing · 100 panels × 1 person-minute per panel/).isVisible());
      assert.ok(await pickup.getByText(/Liftgate loading · 4 pallets × 20 person-minutes per pallet/).isVisible());
      assert.ok(await pickup.getByText(/Moving pallets to the loading point · 4 pallets × 20 person-minutes per pallet/).isVisible());
      assert.ok(await pickup.getByText(/260 person-minutes in total/).isVisible());
      const pallets = pickup.getByLabel("Actual pallet count");
      await pallets.fill("5");
      assert.ok(await pickup.getByText(/Moving pallets to the loading point · 5 pallets × 20 person-minutes per pallet/).isVisible());
      assert.equal(await hours.inputValue(), "2.5");
      assert.equal(await details.getByText("Packing materials").count(), 0);
      assert.equal(await details.getByText("Palletizing / packing").count(), 1);
      assert.ok(await details.getByText("$500.00", { exact: true }).isVisible());
      assert.ok(await details.getByText("$2,832.00", { exact: true }).isVisible());
      await pallets.clear();
      assert.equal(await hours.inputValue(), "2.17");
      await pickup.getByText("How we estimate labor", {exact:true}).click();
      await workers.fill("4");
      assert.equal(await hours.inputValue(), "1.09");
      await hours.fill("3.5");
      assert.equal(await hours.inputValue(), "3.5");
      await pickup.getByRole("button", { name: "Use suggested estimate" }).click();
      assert.equal(await hours.inputValue(), "2.17");
      await residential.uncheck();
      assert.ok(!await carrying.isChecked() && await carrying.isEnabled());
      await carrying.check();
      await residential.check();
      await residential.uncheck();
      assert.ok(await carrying.isChecked());
      await carrying.uncheck();
      await packed.check();
      assert.ok(!await packingHelp.isChecked());
      await packed.uncheck();
      assert.ok(await packingHelp.isChecked());
      await dock.check();
      assert.ok(!await liftgate.isChecked() && await liftgate.isEnabled());
      await liftgate.check();
      await dock.uncheck();
      await dock.check();
      assert.ok(await liftgate.isChecked());
      await liftgate.uncheck();
      await customerLoads.check();
      await packed.check();
      await removed.uncheck();
      assert.equal(await pickup.locator("input:enabled").count(), 1);
      assert.equal(await pickup.locator("input:checked").count(), 0);
      assert.equal(await delivery.locator(".pv-freight-breakdown").count(), 0);
      await removed.check();
      assert.ok(await packed.isChecked() && await dock.isChecked());
      assert.equal(await workers.count(), 0);
      assert.equal(await equipmentNote.count(), 0);
      await crewLoads.check();
      assert.equal(await equipmentNote.count(), 1);
      assert.equal(await hours.inputValue(), "0.34");
      await customerLoads.check();
      assert.equal(await workers.count(), 0);
      for (const [label, value] of [
        ["Street address", "123 Test St"], ["City", "Menifee"], ["ZIP code", "92584"],
      ]) await delivery.getByLabel(label, { exact: true }).fill(value);
      assert.ok(await delivery.getByText("Enter the actual pallet count to calculate transportation.").isVisible());
      assert.equal(await pickup.locator(".pv-pickup-dimensions input:required").count(), 1);
      assert.equal(await pickup.locator(".pv-pickup-dimensions input:optional").count(), 4);
      await pallets.fill("4");
      await delivery.getByText("Pickup pricing calculated.", { exact: true }).waitFor({timeout:15000});
      assert.equal(freightBody.pickup.palletCount, 4);
      assert.ok(await details.getByText("10 mi", {exact:true}).isVisible());
      for (const field of ["grossWeightLb", "lengthIn", "widthIn", "heightIn"])
        assert.equal(freightBody.pickup[field], null);
      for (const [label, value] of [
        ["Actual total gross weight (lb)", "5000"],
        ["Pallet outside length (in)", "90"],
        ["Pallet outside width (in)", "48"],
        ["Pallet outside height (in)", "40"],
      ]) await delivery.getByLabel(label).fill(value);
      await delivery
        .getByText("Pickup pricing calculated.", { exact: true })
        .waitFor({ timeout: 15000 });
      assert.equal(freightBody.pickup.grossWeightLb, 5000);
      assert.equal(freightBody.pickup.properlyPacked, true);
      assert.equal(freightBody.pickup.customerLoads, true);
      assert.equal(await equipmentNote.count(), 0);
      assert.equal(freightBody.pickup.laborHours, null);
      assert.equal(freightBody.pickup.packingHelp, false);
      assert.equal(freightBody.pickup.liftgate, false);
      await packed.uncheck();
      await dock.uncheck();
      await residential.check();
      await crewLoads.check();
      await delivery.getByText("Pickup pricing calculated.", { exact: true }).waitFor();
      assert.equal(freightBody.pickup.customerLoads, false);
      assert.equal(await equipmentNote.count(), 1);
      assert.equal(freightBody.pickup.laborHours, 2.17);
      assert.equal(freightBody.pickup.workers, 2);
      assert.equal(await details.getByText("Packing materials").count(), 0);
      assert.ok(await details.getByText("$2,882.00", { exact: true }).isVisible());
      assert.ok(freightBody.pickup.packingHelp && freightBody.pickup.liftgate && freightBody.pickup.carryingHelp);
      assert.equal(freightBody.bookings[0].vehicle, "trailer");
      assert.equal(bundle.processingTotal, 1125);
      assert.equal(
        await delivery
          .getByRole("button", { name: "Download quotation", exact: true })
          .count(),
        0,
      );
      assert.equal(
        await delivery
          .getByRole("button", { name: "Proceed to payment", exact: true })
          .isDisabled(),
        true,
      );
      await delivery.getByLabel("Phone", { exact: true }).fill("5555550123");
      await delivery
        .getByLabel(
          "I confirm the panel details and request these time windows, subject to receiving requirements and company confirmation.",
          { exact: true },
        )
        .check();
      const submit = delivery.getByRole("button", {
        name: "Submit recycling order request",
        exact: true,
      });
      assert.equal(
        await submit.evaluate((e) => getComputedStyle(e).backgroundColor),
        "rgb(244, 197, 38)",
      );
      assert.deepEqual(
        await delivery.locator("form").evaluate((e) =>
          Array.from(e.elements)
            .filter((x) => x.willValidate && !x.validity.valid)
            .map((x) => ({
              name: x.name,
              value: x.value,
              validation: x.validationMessage,
            })),
        ),
        [],
      );
      await submit.click();
      await delivery
        .getByRole("heading", { name: "Order request received", exact: true })
        .waitFor();
      assert.deepEqual(orderBody.pickup, freightBody.pickup);
      assert.equal(orderBody.pickup.grossWeightLb, 5000);
      assert.equal(orderBody.bookings[0].vehicle, "trailer");
      assert.equal(
        await delivery.locator(".pv-delivery-steps li.is-reached").count(),
        3,
      );
      await delivery
        .getByRole("button", { name: "Email quotation", exact: true })
        .click();
      await delivery
        .getByText("Quotation sent to customer@example.invalid.", {
          exact: true,
        })
        .waitFor();
      assert.equal(
        emailBody.freightQuoteId,
        "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      );
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
      );
      await page.screenshot({
        path: "/tmp/pv-pickup-" + width + ".png",
        timeout: 10000,
      });
      console.log(
        width,
        "Trailer pricing fallback, separate actual vehicle, pickup details, automatic freight, itemized email, yellow submit, progress and disabled payment passed (mock only)",
      );
      await page.close();
    }
  } finally {
    await browser.close();
    fs.rmSync(temp, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
