import { model } from "../../lib/our-solution/model";
import { activeOurSolutionDataOrSeed } from "../../server/our-solution/store";
import { MarketBars } from "./market-bars";
import s from "./opportunity.module.css";

export async function RetirementPressure() {
  const { data } = await activeOurSolutionDataOrSeed("US");
  const { perCapitaKg } = model(data);
  return <MarketBars pressure={perCapitaKg} />;
}

const recoveryRates = [
  ["Shredding", "<", 80],
  ["Thermal processing", "~", 88],
  ["PV Circulator", "≥", 99.3],
] as const;

export function RecyclingCosts() {
  return <div className={s.chart}>
    <div className={s.comparison}>
      <div>
        <strong>Cost structure</strong>
        <div className={s.stack}>
          <div><b>50%</b><span>Recycling process</span></div>
          <div><b>25%</b><span>Transportation<em>Too far</em></span></div>
          <div><b>25%</b><span>Residual disposal<em>Too little clean output</em></span></div>
        </div>
      </div>
      <div>
        <strong>Product recovery rate</strong>
        <div className={s.rates}>
          {recoveryRates.map(([method, sign, rate]) =>
            <div key={method}>
              <div><span>{method}</span><b>{sign}{rate}%</b></div>
              <div className={s.track} aria-hidden="true"><span style={{width: rate + "%"}} /></div>
            </div>
          )}
        </div>
      </div>
    </div>
    <div className={s.note}>Illustrative cost split for conventional recycling. Actual costs and recovery rates vary by facility and panel type.</div>
  </div>;
}

const policies = [
  ["European Union", "WEEE Directive", "Producers finance collection and treatment of covered equipment."],
  ["European Union", "Ecodesign for Sustainable Products Regulation (ESPR)", "Product rules can set recycled content and design requirements."],
  ["European Union", "Digital Product Passport", "Applicable product rules specify which records must travel with a product."],
  ["Germany", "Circular Economy Act (KrWG)", "The waste hierarchy prioritizes reuse and recycling over disposal."],
  ["France", "Anti-Waste Law (AGEC)", "Producer responsibility supports collection and reuse programs."],
  ["Italy", "National Circular Economy Strategy", "Policy supports markets for secondary raw materials."],
  ["Spain", "España Circular 2030", "Resource efficiency goals encourage material recovery."],
  ["Poland", "Producer responsibility for electrical equipment", "Producers organize collection and treatment of covered waste."],
  ["Netherlands", "National Circular Economy Programme", "The 2050 goal encourages substitution of primary materials."],
  ["Switzerland", "Circular economy provisions", "Resource conservation measures encourage reuse and recovery."],
  ["California", "Universal waste regulations", "Handlers must follow applicable notification, storage and reporting rules."],
  ["Japan", "Basic Act for Establishing a Sound Material-Cycle Society", "National policy promotes reuse and recycling of resources."],
  ["Victoria, Australia", "E-waste landfill ban", "Retired panels need a route outside landfill."],
];

export function PolicyTable() {
  return <div className={s.chart}>
    <table className={s.policy}>
      <thead><tr><th scope="col">Market</th><th scope="col">Policy</th><th scope="col">Implication for operators</th></tr></thead>
      <tbody>{policies.map(([market,policy,impact]) =>
        <tr key={policy}><th scope="row">{market}</th><td>{policy}</td><td>{impact}</td></tr>)}</tbody>
    </table>
    <div className={s.note}>Selected laws and policy goals. Scope and effective dates vary by product and jurisdiction.</div>
  </div>;
}
