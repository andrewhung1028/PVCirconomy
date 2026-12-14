import { parameter } from "../../lib/our-solution/parameters";
import { websiteDataFromAssumptions, websiteNumber } from "../../lib/our-solution/public-data";
import { equipmentScenario } from "./economics";
import s from "./panel-supply.module.css";

const rounded = (n: number) => Math.round(n).toLocaleString("en-US");
const dollars = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export async function OwnerBenefits() {
  const scenario = await equipmentScenario();
  if (!scenario) return <a href="/solutions/?market=US#regulation">Compare processing emissions →</a>;

  const { data, panelsPerMw, solutions, annualMW } = scenario;
  const assumptions = websiteDataFromAssumptions(data.assumptions);
  const low = websiteNumber(assumptions, "stakes.cost.nrel_landfill_low_usd_per_panel");
  const high = websiteNumber(assumptions, "stakes.cost.nrel_landfill_high_usd_per_panel");
  const fee = (low + high) / 2;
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
        <div>If the recycler waives its fee, the owner could save <b>{dollars(panelsPerMw * fee)} in landfill fees</b> before transport.</div>
        <div>At a $0 fee, our {data.scenario.region} model still shows <b>{dollars(circulator.perMw.ebitda)} in EBITDA per MW</b> for the recycler at {rounded(annualMW)} MW a year.</div>
      </div>

      <div className={s.carbon}>
        <div className={s.label}>Carbon result</div>
        <div className={s.now}>
          <div><b>Today</b> · Reputation through ESG disclosure</div>
          <div><b>{reduction(shredding)} t CO₂e less than shredding</b> and {reduction(thermal)} t less than thermal processing. Each panel’s EasyCycle passport records the result.</div>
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
          <div>Glass pozzolan could replace cement whose production emits <b>40.3 t CO₂e per MW</b>.</div>
          <span>Net savings unverified. No revenue assumed.</span>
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
      <p><b>U.S. fees.</b> We use ${fee} per panel, the midpoint of the <a href="/solutions/?market=US#stakes">NREL landfill range</a> of ${low}–${high}. Actual savings depend on local fees. This example excludes transport and taxes. The <a href="#economics">recycler’s EBITDA estimate</a> uses modeled costs and material prices, before freight.</p>
      <p><b>Processing.</b> Our <a href="/solutions/?market=US#regulation">U.S. model</a> uses {shredding.kwh}, {thermal.kwh} and {circulator.kwh} kWh per panel for shredding, thermal processing and PV Circulator, respectively. We apply the <a href="https://www.epa.gov/egrid/summary-data">EPA eGRID</a> average of {websiteNumber(assumptions, "impact.grid_kg_co2e_per_kwh")} kg CO₂e/kWh. This excludes transport and downstream processing.</p>
      <p><b>Cement.</b> The <a href="#process">glass pozzolan example</a> assumes 43.89 metric tons of displaced cement at 919 kg CO₂e per metric ton. The manufacturing footprint is separate from the processing comparison. Net savings would require verification. Revenue depends on credits being issued and sold.</p>
    </details>
  </div>;
}
