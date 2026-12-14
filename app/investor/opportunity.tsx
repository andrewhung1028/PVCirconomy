import { translate, type OurSolutionLocale } from "../../lib/i18n/narrative";
import { seededOurSolutionData } from "../../lib/our-solution-data";
import { model } from "../../lib/our-solution/model";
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

export async function InstalledMarkets({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const values = await fleet();
  return values && <Markets locale={locale} {...values} />;
}

export async function FleetSummary({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const us = (await fleet())?.markets.find(m => m.code === "US");
  if (!us) return null;
  const share = (...labels: string[]) => Math.round(us.rows.filter(row => labels.includes(row.label))
    .reduce((value, row) => value + row.value, 0) * 100 / us.total);
  return <>
    <p>{t("{0} U.S. solar capacity reached {1} GWdc by September 2026. We value the metals in those panels at the previous month’s closing prices, before recovery losses and costs.", <strong>{t("The U.S. solar fleet already holds about ${0}B of materials.", Math.round(us.total / 1e9))}</strong>, us.gw)}</p>
    <p>{t("Silver and aluminum make up about {0}% of that value. Glass accounts for 70% of the weight but about {1}% of the value. Only a fraction of the fleet retires each year.", share("Silver", "Aluminum"), share("Glass"))}</p>
  </>;
}

export async function RetirementPressure({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const scenario = await equipmentScenario();
  return scenario && <MarketBars locale={locale} pressure={scenario.perCapitaKg} />;
}

const silverScaleMax = 1.5;

// Wang et al. (2025), Table S5, USD per metric ton. Use the published total
// because the individual line items are rounded.
const recyclingCost = 1050.2;
const collectionAndTransport = 100.1 + 110.2;
const disposal = 324.2;
const costShare = (cost: number) => (100 * cost / recyclingCost).toFixed(1) + "%";

export async function RecyclingCosts({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const costGroups = [
    {label: t("Processing and other costs"), cost: recyclingCost - collectionAndTransport - disposal},
    {label: t("Collection and transportation"), cost: collectionAndTransport},
    {label: t("Residual disposal"), cost: disposal},
  ];
  const { solutions } = await equipmentScenario() ?? model(seededOurSolutionData);
  const powder = solutions.PVCIRCULATOR.silverUpperPct;
  const shredded = solutions.SHREDDING.silverUpperPct;
  const kgPerKgSilver = (percent: number) => Math.round(100 / percent).toLocaleString("en-US");
  const silverConcentrations = [
    [t("Shredding"), t("mixed fragments"), shredded, 4],
    [t("Thermal processing"), t("cell laminate"), solutions.HOT_KNIFE.silverUpperPct, 3],
    ["PV Circulator", t("cell powder"), powder, 3],
  ] as const;
  return <div className={s.chart}>
    <div className={s.comparison}>
      <div role="group" aria-label={t("Recycling costs in China")}>
        <div className={s.targets}>{t("Solar panel recycling costs in China · Wang et al. (2025)")}</div>
        <div className={s.headline}>
          <strong>{costShare(collectionAndTransport + disposal)}</strong>
          <span>{t("of modeled costs went to collection, transportation, and disposal")}</span>
        </div>
        <div className={s.stack} style={{gridTemplateColumns:costGroups.map(({cost}) => costShare(cost)).join(" ")}}>
          {costGroups.map(({cost, label}) =>
            <div key={label}><b>{costShare(cost)}</b><span>{label}</span></div>
          )}
        </div>
        <div className={s.explanation}>{t("Collecting and transporting panels accounted for {0} of costs. Disposing of residues accounted for another {1}. PV Circulator targets both by processing panels locally and separating more material for reuse.", costShare(collectionAndTransport), costShare(disposal))}</div>
        <details className={s.note}>
          <summary>{t("Cost breakdown and sources")}</summary>
          <small>{t("Recycling cost study")}</small>
          <h4>{t("Where the 50.9% comes from")}</h4>
          <div>{t("We calculated these shares from {0}. Of $1,050.20 per metric ton, collection cost $100.10, transportation $110.20, and disposal $324.20. The remaining 49.1% includes dismantling, processing, labor, depreciation, and other expenses.", <a href="https://pmc-oa-opendata.s3.amazonaws.com/PMC12032929.1/mmc1.pdf#page=8">{t("Wang et al. (2025, Table S5)")}</a>)}</div>
          <p>{t("{0} Automating separation can also reduce processing costs. The study estimates the cost breakdown in China. It does not measure PV Circulator’s savings. Actual savings depend on local conditions.", <strong>{t("PV Circulator’s goal is to cut total costs by more than 50%.")}</strong>)}</p>
          <p>{t("{0} Facility location and hazardous waste classification can affect hauling and landfill fees. {1}", <strong>{t("U.S. projects.")}</strong>, <a href="https://iea-pvps.org/wp-content/uploads/2022/09/Report-IEA-PVPS-T12-24_2022_Status-of-PV-Module-Recycling.pdf#page=42">{t("IEA PVPS (2022, p. 40)")}</a>)}</p>
        </details>
      </div>
      <div id="materials" role="group" aria-label={t("Silver concentration target")}>
        <div className={s.headline}>
          <strong>≈{Math.round(powder / shredded)}×</strong>
          <span>{t("Silver concentration")}</span>
        </div>
        <div className={s.rates}>
          <span className={s.note}>{t("Silver concentration · 0–{0}%", silverScaleMax)}</span>
          {silverConcentrations.map(([method, material, percent, digits]) =>
            <div key={method}>
              <span>{method} <span className={s.note}>({material})</span></span>
              <div className={s.track} aria-hidden="true"><span style={{width: (percent / silverScaleMax * 100) + "%"}} /></div>
              <b>≈{percent.toFixed(digits)}%</b>
            </div>
          )}
        </div>
        <div className={s.note}>{t("In our model, {0} kg of cell powder and {1} kg of shredded material each contain 1 kg of silver before refining. The actual yield depends on the refining process.", kgPerKgSilver(powder), kgPerKgSilver(shredded))}</div>
      </div>
    </div>
  </div>;
}

export function PolicyTable({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const policies = [
    [t("California"), t("Universal waste regulations"), t("Handlers must follow applicable notification, storage and reporting rules.")],
    [t("European Union"), t("WEEE Directive"), t("Producers finance collection and treatment of covered equipment.")],
    [t("European Union"), t("Ecodesign for Sustainable Products Regulation (ESPR)"), t("Product rules can set recycled content and design requirements.")],
    [t("European Union"), t("Digital Product Passport"), t("Applicable product rules specify which records must travel with a product.")],
    [t("Germany"), t("Circular Economy Act (KrWG)"), t("The waste hierarchy prioritizes reuse and recycling over disposal.")],
    [t("France"), t("Anti-Waste Law (AGEC)"), t("Producer responsibility supports collection and reuse programs.")],
    [t("Italy"), t("National Circular Economy Strategy"), t("Policy supports markets for secondary raw materials.")],
    [t("Spain"), t("España Circular 2030"), t("Resource efficiency goals encourage material recovery.")],
    [t("Poland"), t("Producer responsibility for electrical equipment"), t("Producers organize collection and treatment of covered waste.")],
    [t("Netherlands"), t("Dutch circular economy policy"), t("The 2050 goal encourages substitution of primary materials.")],
    [t("Switzerland"), t("Circular economy provisions"), t("Resource conservation measures encourage reuse and recovery.")],
    [t("Japan"), t("Basic Act for Establishing a Sound Material-Cycle Society"), t("National policy promotes reuse and recycling of resources.")],
    [t("Victoria, Australia"), t("E-waste landfill ban"), t("Retired panels need a route outside landfill.")],
  ];
  return <div className={s.chart}>
    <table className={s.policy}>
      <thead><tr><th scope="col">{t("Market")}</th><th scope="col">{t("Policy")}</th><th scope="col">{t("Implication for operators")}</th></tr></thead>
      <tbody>{policies.map(([market,policy,impact]) =>
        <tr key={policy}><th scope="row">{market}</th><td>{policy}</td><td>{impact}</td></tr>)}</tbody>
    </table>
    <div className={s.note}>{t("Selected laws and policy goals. Scope and effective dates vary by product and jurisdiction.")}</div>
  </div>;
}
