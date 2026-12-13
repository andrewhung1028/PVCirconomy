import { model } from "../../lib/our-solution/model";
import { activeOurSolutionDataOrSeed } from "../../server/our-solution/store";
import { MarketBars } from "./market-bars";
import s from "./opportunity.module.css";

export async function RetirementPressure() {
  const { data } = await activeOurSolutionDataOrSeed("US");
  const { perCapitaKg } = model(data);
  return <MarketBars pressure={perCapitaKg} />;
}

const silverScaleMax = 1.5;
const silverConcentrations = [
  ["Shredding", "mixed fragments", 0.06],
  ["Thermal processing", "cell laminate", 0.4],
  ["PV Circulator", "cell powder", 1.4],
] as const;

export function RecyclingCosts() {
  return <div className={s.chart}>
    <div className={s.targets}>PV Circulator targets</div>
    <div className={s.comparison}>
      <div role="group" aria-label="Recycling cost target">
        <div className={s.headline}>
          <strong>&gt;50%</strong>
          <span>Lower recycling costs per panel</span>
        </div>
        <div className={s.note}>Conventional recycling cost breakdown</div>
        <div className={s.stack}>
          <div><b>50%</b><span>Recycling process</span></div>
          <div><b>25%</b><span>Transportation</span></div>
          <div><b>25%</b><span>Residual disposal</span></div>
        </div>
        <div className={s.note}>PV Circulator aims to cut costs by processing panels closer to where they retire, automating separation and sending less material to disposal.</div>
      </div>
      <div role="group" aria-label="Silver concentration target">
        <div className={s.headline}>
          <strong>&gt;20×</strong>
          <span>The silver concentration of shredded fragments</span>
        </div>
        <div className={s.rates}>
          <span className={s.note}>Silver concentration · 0–{silverScaleMax}%</span>
          {silverConcentrations.map(([method, material, percent]) =>
            <div key={method}>
              <span>{method} <span className={s.note}>({material})</span></span>
              <div className={s.track} aria-hidden="true"><span style={{width: (percent / silverScaleMax * 100) + "%"}} /></div>
              <b>≈{percent}%</b>
            </div>
          )}
        </div>
        <div className={s.note}>PV Circulator concentrates silver in cell powder by separating the cells from glass and other panel materials.</div>
      </div>
    </div>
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
