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
          <span>cost savings target</span>
        </div>
        <div className={s.note}>Conventional recycling costs · Illustrative breakdown</div>
        <div className={s.stack}>
          <div><b>50%</b><span>Recycling process</span></div>
          <div><b>25%</b><span>Transportation <em>Too far</em></span></div>
          <div><b>25%</b><span>Residual disposal <em>Too little clean output</em></span></div>
        </div>
        <div className={s.explanation}>In this example, transportation and residual disposal each account for about 25% of total costs. PV Circulator targets both by processing panels closer to where they retire and sending less material to disposal. To save more than 50%, we also aim to cut processing costs by automating separation.</div>
        <details className={s.note}>
          <summary>Cost assumptions and sources</summary>
          <div>PV Circonomy assumes a 50/25/25 split for this example. The studies below use different cost categories and do not measure PV Circulator savings.</div>
          <p><strong>Collection, transportation, and disposal.</strong> In a model for China, transportation accounted for 10.5% of total costs and disposal for 30.9%. Together they accounted for 41.4%. Including collection brought the share to 50.9%. We calculated these shares from <a href="https://pmc-oa-opendata.s3.amazonaws.com/PMC12032929.1/mmc1.pdf#page=8">Wang et al. (2025, Table S5)</a>.</p>
          <p><strong>Longer hauls and costly residues.</strong> In a narrower model for crystalline silicon panels, transportation cost $3.36 per m² and landfilling residues cost $3.11 per m² out of $6.72 per m² in private costs. The model included long hauls and high sludge disposal fees. <a href="https://www.mdpi.com/1996-1073/13/14/3650#energies-13-03650-f003">Markert et al. (2020, Fig. 3)</a></p>
          <p><strong>U.S. projects.</strong> Facility location and hazardous waste classification can affect hauling and landfill fees. <a href="https://iea-pvps.org/wp-content/uploads/2022/09/Report-IEA-PVPS-T12-24_2022_Status-of-PV-Module-Recycling.pdf#page=42">IEA PVPS (2022, p. 40)</a></p>
        </details>
      </div>
      <div id="materials" role="group" aria-label="Silver concentration target">
        <div className={s.headline}>
          <strong>&gt;20×</strong>
          <span>Silver concentration</span>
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
        <div className={s.note}>To deliver 1 kg of contained silver, a refiner would handle about 71 kg of cell powder or 1,667 kg of shredded fragments. Actual silver recovery depends on refining.</div>
      </div>
    </div>
  </div>;
}

const policies = [
  ["California", "Universal waste regulations", "Handlers must follow applicable notification, storage and reporting rules."],
  ["European Union", "WEEE Directive", "Producers finance collection and treatment of covered equipment."],
  ["European Union", "Ecodesign for Sustainable Products Regulation (ESPR)", "Product rules can set recycled content and design requirements."],
  ["European Union", "Digital Product Passport", "Applicable product rules specify which records must travel with a product."],
  ["Germany", "Circular Economy Act (KrWG)", "The waste hierarchy prioritizes reuse and recycling over disposal."],
  ["France", "Anti-Waste Law (AGEC)", "Producer responsibility supports collection and reuse programs."],
  ["Italy", "National Circular Economy Strategy", "Policy supports markets for secondary raw materials."],
  ["Spain", "España Circular 2030", "Resource efficiency goals encourage material recovery."],
  ["Poland", "Producer responsibility for electrical equipment", "Producers organize collection and treatment of covered waste."],
  ["Netherlands", "Dutch circular economy policy", "The 2050 goal encourages substitution of primary materials."],
  ["Switzerland", "Circular economy provisions", "Resource conservation measures encourage reuse and recovery."],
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
