import { model } from "../../lib/our-solution/model";
import { activeOurSolutionDataOrSeed } from "../../server/our-solution/store";
import { MarketBars } from "./market-bars";
import s from "./opportunity.module.css";

export async function RetirementPressure() {
  const { data } = await activeOurSolutionDataOrSeed("US");
  const { perCapitaKg } = model(data);
  return <MarketBars pressure={perCapitaKg} />;
}

export function RecyclingCosts() {
  return <div className={s.chart}>
    <div className={s.materials}>
      <div className={s.ring}><strong>&lt;20%</strong></div>
      <div><strong>Material with resale value</strong>
        <div>In this example, less than a fifth of panel mass earns a return directly, mainly from aluminum and copper. The rest needs further treatment or disposal.</div>
      </div>
    </div>
    <div className={s.costs}>
      <strong>How a recycler spends each dollar</strong>
      <div className={s.stack} aria-hidden="true"><b>50%</b><b>25%</b><b>25%</b></div>
      {["Processing", "Transport", "Residual disposal"].map((name,i) =>
        <div className={s.key} key={name}><span aria-hidden="true"/>{name}<b>{i === 0 ? "50¢" : "25¢"}</b></div>)}
    </div>
    <div className={s.note}>Illustrative conventional recycling scenario. Actual costs and saleable output vary with haul distance, separation quality and buyer specifications.</div>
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
