import { cache } from "react";
import { equipmentScenario } from "./economics";
import { marketValues } from "./market-data";
import { Markets } from "./markets";
import { MarketBars } from "./market-bars";
import s from "./opportunity.module.css";

const fleet = cache(async () => {
  const scenario = await equipmentScenario();
  return scenario && marketValues(scenario.data, scenario.prices);
});

export async function InstalledMarkets() {
  const values = await fleet();
  return values && <Markets {...values} />;
}

export async function FleetSummary() {
  const us = (await fleet())?.markets.find(m => m.code === "US");
  if (!us) return null;
  const share = (...labels: string[]) => Math.round(us.rows.filter(row => labels.includes(row.label))
    .reduce((value, row) => value + row.value, 0) * 100 / us.total);
  return <>
    <p><strong>The U.S. solar fleet already holds about ${Math.round(us.total / 1e9)}B of materials.</strong> U.S. solar capacity reached {us.gw} GWdc by September 2026. We value the metals in those panels at the previous month’s closing prices, before recovery losses and costs.</p>
    <p>Silver and aluminum make up about {share("Silver", "Aluminum")}% of that value. Glass accounts for 70% of the weight but about {share("Glass")}% of the value. Only a fraction of the fleet retires each year.</p>
  </>;
}

export async function RetirementPressure() {
  const scenario = await equipmentScenario();
  return scenario && <MarketBars pressure={scenario.perCapitaKg} />;
}

const silverScaleMax = 1.5;
const silverConcentrations = [
  ["Shredding", "mixed fragments", 0.06],
  ["Thermal processing", "cell laminate", 0.4],
  ["PV Circulator", "cell powder", 1.4],
] as const;

// Wang et al. (2025), Table S5, USD per metric ton. Use the published total
// because the individual line items are rounded.
const recyclingCost = 1050.2;
const collectionAndTransport = 100.1 + 110.2;
const disposal = 324.2;
const costShare = (cost: number) => (100 * cost / recyclingCost).toFixed(1) + "%";
const costGroups = [
  {label: "Processing and other costs", cost: recyclingCost - collectionAndTransport - disposal},
  {label: "Collection and transportation", cost: collectionAndTransport},
  {label: "Residual disposal", cost: disposal},
];

export function RecyclingCosts() {
  return <div className={s.chart}>
    <div className={s.comparison}>
      <div role="group" aria-label="Recycling costs in China">
        <div className={s.targets}>Solar panel recycling costs in China · Wang et al. (2025)</div>
        <div className={s.headline}>
          <strong>{costShare(collectionAndTransport + disposal)}</strong>
          <span>of modeled costs went to collection, transportation, and disposal</span>
        </div>
        <div className={s.stack} style={{gridTemplateColumns:costGroups.map(({cost}) => costShare(cost)).join(" ")}}>
          {costGroups.map(({cost, label}) =>
            <div key={label}><b>{costShare(cost)}</b><span>{label}</span></div>
          )}
        </div>
        <div className={s.explanation}>Collecting and transporting panels accounted for {costShare(collectionAndTransport)} of costs. Disposing of residues accounted for another {costShare(disposal)}. PV Circulator targets both by processing panels locally and separating more material for reuse.</div>
        <details className={s.note}>
          <summary>Cost breakdown and sources</summary>
          <small>Recycling cost study</small>
          <h4>Where the 50.9% comes from</h4>
          <div>We calculated these shares from <a href="https://pmc-oa-opendata.s3.amazonaws.com/PMC12032929.1/mmc1.pdf#page=8">Wang et al. (2025, Table S5)</a>. Of $1,050.20 per metric ton, collection cost $100.10, transportation $110.20, and disposal $324.20. The remaining 49.1% includes dismantling, processing, labor, depreciation, and other expenses.</div>
          <p><strong>PV Circulator’s goal is to cut total costs by more than 50%.</strong> Automating separation can also reduce processing costs. The study estimates the cost breakdown in China. It does not measure PV Circulator’s savings. Actual savings depend on local conditions.</p>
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
