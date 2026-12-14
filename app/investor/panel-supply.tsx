import { parameter } from "../../lib/our-solution/parameters";
import { websiteDataFromAssumptions, websiteNumber } from "../../lib/our-solution/public-data";
import { equipmentScenario } from "./economics";
import s from "./panel-supply.module.css";

function RetiredPanels() {
  return <svg className={s.panels} viewBox="0 0 186 112" fill="none" stroke="currentColor" aria-hidden="true">
    <path d="M4 80h137l41-60M4 90h137l41-60M4 100h137l41-60" strokeWidth="2" />
    <g transform="matrix(1 0 -.68 1 45 5)">
      <rect width="136" height="66" strokeWidth="2" />
      <path d="M5 5h126v56H5zM19 5v56M33 5v56M47 5v56M61 5v56M75 5v56M89 5v56M103 5v56M117 5v56M5 19h126M5 33h126M5 47h126" strokeOpacity=".65" />
    </g>
  </svg>;
}

export async function OwnerBenefits() {
  const scenario = await equipmentScenario();
  if (!scenario) return <a href="/solutions/?market=US#regulation">Compare processing emissions →</a>;

  const { data, panelsPerMw, solutions } = scenario;
  const assumptions = websiteDataFromAssumptions(data.assumptions);
  const low = websiteNumber(assumptions, "stakes.cost.nrel_landfill_low_usd_per_panel");
  const high = websiteNumber(assumptions, "stakes.cost.nrel_landfill_high_usd_per_panel");
  const fee = (low + high) / 2;
  const savings = Math.round(panelsPerMw * fee).toLocaleString("en-US");
  const { SHREDDING: shredding, PVCIRCULATOR: circulator } = solutions;
  const reduction = shredding.co2eTPerMw - circulator.co2eTPerMw;

  return <div className={s.owner}>
    <div className={s.title}>
      <h3>What the owner gets</h3>
      <span>U.S. example</span>
    </div>

    <div className={s.diagram}>
      <div className={s.input}>
        <RetiredPanels />
        <div>
          <strong>1 MW</strong>
          <b>of retired panels</b>
          <span>About {Math.round(panelsPerMw).toLocaleString("en-US")} panels at {parameter(data, 10, "Panel rating")}&nbsp;W each</span>
        </div>
      </div>
      <div className={s.returns}>
        <div className={s.savings}>
          <strong>${savings}</strong>
          <b>in avoided landfill fees</b>
          <span>Assumes the recycler waives the processing fee.</span>
        </div>
        <div className={s.carbon}>
          <strong>{reduction.toFixed(2)} <span>t CO₂e</span></strong>
          <b>avoided compared with shredding</b>
          <span>The EasyCycle passport records the reduction in emissions from electricity use.</span>
        </div>
        <div className={s.timeline}>
          <div>
            <b>Today</b>
            ESG disclosure builds trust.
          </div>
          <div>
            <b>Future potential</b>
            Revenue if carbon credits are issued and sold.
          </div>
        </div>
      </div>
    </div>

    <div className={s.route} role="group" aria-label="Project referral">
      <span>Owner</span>
      <i aria-hidden="true" />
      <span><img src="/images/pv-infinity.svg" alt="" />PV Circonomy</span>
      <i aria-hidden="true" />
      <span>PV Circulator recycler</span>
    </div>
    <details>
      <summary>How we calculated this example</summary>
      <p><b>Fees.</b> We use ${fee} per panel, the midpoint of the <a href="/solutions/?market=US#stakes">NREL landfill range</a> of ${low}–${high}. Actual savings depend on local disposal and recycling fees. This example excludes transport and taxes.</p>
      <p><b>Emissions.</b> We compare processing electricity only. Shredding uses {shredding.kwh} kWh per panel and PV Circulator uses {circulator.kwh} kWh in this model. We apply the <a href="https://www.epa.gov/egrid/summary-data">EPA eGRID</a> U.S. average of {websiteNumber(assumptions, "impact.grid_kg_co2e_per_kwh")} kg CO₂e/kWh. The estimate excludes transport and downstream processing. We assume no carbon credit income.</p>
    </details>
  </div>;
}
