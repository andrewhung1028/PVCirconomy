import { freightChargeForVehicle } from "../../lib/delivery";
import { parameter, scenarioPanelWeightKg, scenarioPanelWeightLb } from "../../lib/our-solution/parameters";
import { websiteDataFromAssumptions, websiteNumber } from "../../lib/our-solution/public-data";
import { equipmentScenario } from "./economics";
import s from "./panel-supply.module.css";

const rounded = (n: number) => Math.round(n).toLocaleString("en-US");
const dollars = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

// Fixed U.S. illustration using the PV Circulator freight model on Dec 14, 2026.
// A 53-foot trailer fits 16 single-layer pallets of 30 panels at the modeled weight.
const trailer = { base: 0, perMile: 3.11, minimum: 1000 };
const panelsPerLoad = 16 * 30;
const feePerLb = 0.10;
const nearbyMiles = 200;
const distantMiles = 600;

export async function OwnerBenefits() {
  const scenario = await equipmentScenario();
  if (!scenario) return <a href="/solutions/?market=US#regulation">Compare processing emissions →</a>;

  const { data, panelsPerMw, solutions, annualMW } = scenario;
  const assumptions = websiteDataFromAssumptions(data.assumptions);
  const weightLb = scenarioPanelWeightLb(data) * panelsPerMw;
  const processing = weightLb * feePerLb;
  const trips = Math.ceil(panelsPerMw / panelsPerLoad);
  const freight = (miles: number) => trips * freightChargeForVehicle(miles, trailer)!;
  const nearby = freight(nearbyMiles);
  const distant = freight(distantMiles);
  const { SHREDDING: shredding, HOT_KNIFE: thermal, PVCIRCULATOR: circulator } = solutions;
  const methods = [shredding, thermal, circulator];
  const maxEmissions = Math.max(...methods.map(m => m.co2eTPerMw));
  const reduction = (method: typeof shredding) => (method.co2eTPerMw - circulator.co2eTPerMw).toFixed(2);

  return <div className={s.owner}>
    <h3>What an owner gets from retiring 1&nbsp;MW</h3>
    <div className={s.diagram}>
      <div className={s.input}>
        <svg viewBox="0 0 54 34" aria-hidden="true">
          <path d="M1 1h52v32H1zM14 1v32M27 1v32M40 1v32M1 12h52M1 22h52" />
        </svg>
        <div>
          <div className={s.label}>Owner retires</div>
          <strong>1 MW</strong>
          ≈ {rounded(panelsPerMw)} panels at {parameter(data, 10, "Panel rating")}&nbsp;W
        </div>
      </div>
      <div className={s.twoReturns}>Two returns to the owner</div>

      <div className={s.cost}>
        <div className={s.label}>Lower retirement cost</div>
        <strong>Lower fee, or none</strong>
        <div>On-site recycling cuts inbound freight to $0. The owner saves <b>{dollars(nearby)}</b> compared with a {nearbyMiles}-mile haul or <b>{dollars(distant)}</b> compared with {distantMiles} miles.</div>
        <div>At a $0 recycling fee, our {data.scenario.region} model estimates <b>{dollars(circulator.perMw.ebitda)} in EBITDA per MW</b> for a recycler processing {rounded(annualMW)} MW a year.</div>
      </div>

      <div className={s.carbon}>
        <div className={s.label}>Carbon result</div>
        <div className={s.now}>
          <div><b>Today</b> · Reputation through ESG disclosure</div>
          <div><b>{reduction(shredding)} t CO₂e less than shredding</b> or {reduction(thermal)} t less than thermal processing. Each panel’s EasyCycle passport records the result.</div>
          <div className={s.chart}>
            <div>Processing electricity emissions · t CO₂e per MW</div>
            {methods.map(method =>
              <div className={s.bar} key={method.code}>
                <span>{method === thermal ? "Thermal" : method.label}</span>
                <i aria-hidden="true" style={{ width: maxEmissions ? method.co2eTPerMw / maxEmissions * 100 + "%" : 0 }} />
                <span>{method.co2eTPerMw.toFixed(2)}</span>
              </div>
            )}
          </div>
        </div>
        <div className={s.future}>
          <b>Later</b> · Potential carbon credit revenue
          <div>Owners could earn revenue if a carbon program verifies the emissions saved during recycling and issues credits they can sell.</div>
        </div>
      </div>
    </div>

    <div className={s.flow}>
      How panels reach the line
      <div className={s.route}>
        <div><b>Owner</b>Retires panels</div>
        <i aria-hidden="true" />
        <div><b>PV Circonomy</b>Refers the project</div>
        <i aria-hidden="true" />
        <div><b>Nearest PV Circulator recycler</b>Processes the panels</div>
      </div>
      One line needs about {rounded(100 * panelsPerMw / 52)} panels a week to reach 100 MW a year.
    </div>
    <details>
      <summary>Assumptions and sources</summary>
      <small>Owner economics</small>
      <h4>How we estimate costs and emissions</h4>
      <p><b>Inbound freight.</b> The <a href="/pv-circulator/?market=US#pvc2-distance-title">U.S. freight model</a> (Dec. 14, 2026) allows up to {panelsPerLoad} panels per trailer. We model {trips} trips at ${trailer.perMile.toFixed(2)} per mile one way, with a {dollars(trailer.minimum)} minimum per trip. On-site recycling eliminates those trips. The savings cover only the cost of hauling retired panels. They exclude moving the equipment and shipping recovered materials.</p>
      <p><b>Recycler earnings.</b> The <a href="#economics">{data.scenario.region} model</a> assumes the recycler sells cell powder directly to a refiner. EBITDA excludes freight. The $0 recycling fee illustrates how material sales can support the recycler. Actual fees vary by project.</p>
      <p><b>For comparison.</b> At ${feePerLb.toFixed(2)}/lb, the owner pays {dollars(processing)} to process 1 MW of panels at {scenarioPanelWeightKg(data)} kg each (about {rounded(weightLb)} lb in total). Including inbound freight, the cost rises to {dollars(processing + nearby)} at {nearbyMiles} miles or {dollars(processing + distant)} at {distantMiles} miles. These estimates exclude removal, packing, handling and taxes.</p>
      <p><b>Processing.</b> Our <a href="/solutions/?market=US#regulation">U.S. model</a> uses {shredding.kwh}, {thermal.kwh} and {circulator.kwh} kWh per panel for shredding, thermal processing and PV Circulator, respectively. We apply the <a href="https://www.epa.gov/egrid/summary-data">EPA eGRID</a> average of {websiteNumber(assumptions, "impact.grid_kg_co2e_per_kwh")} kg CO₂e/kWh. This excludes transport and downstream processing.</p>
    </details>
  </div>;
}
