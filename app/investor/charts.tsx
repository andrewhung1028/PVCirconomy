import { PolicyTable, RecyclingCosts, RetirementPressure } from "./opportunity";
import { SolarCycle } from "./cycle";
import { globalMarket, regionalMarkets } from "./market-data";
import { Markets } from "./markets";
import type { ReactNode } from "react";
import s from "./charts.module.css";

function Steps({rows}: {rows: [string,string][]}) {
  return <ol className={s.steps}>{rows.map(([label, value], i) =>
    <li key={label}><span aria-hidden="true">{String(i+1).padStart(2,"0")}</span>
      <div><strong>{label}</strong><div>{value}</div></div>
    </li>
  )}</ol>;
}

function Matrix({rows}: {rows:string[][]}) {
  const [head,...body] = rows;
  return <table className={s.matrix}>
    <thead><tr>{head.map(label=><th key={label} scope="col">{label}</th>)}</tr></thead>
    <tbody>{body.map(([key,...values])=><tr key={key}><th scope="row">{key}</th>
      {values.map((value,i)=><td key={i}>{value}</td>)}</tr>)}</tbody>
  </table>;
}

function Merge({inputs,output}: {inputs:string[];output:string}) {
  return <div className={s.merge}>
    <div>{inputs.map(item=><strong key={item}>{item}</strong>)}</div>
    <svg viewBox="0 0 600 140" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M100 0V18Q100 60 142 60H458Q500 60 500 18V0M300 0V130" />
      <path d="M288 117L300 131L312 117" strokeWidth="4"/>
    </svg>
    <b>{output}</b>
  </div>;
}

// June 2026 base case, USD per MW of retired modules processed.
const revenuePerMW = [
  { source: "Recycling fees", product: "Panel processing ($10/panel)", unitPrice: 500, amount: 33333 },
  { source: "Silver", product: "95% silver", unitPrice: 1872916, amount: 53378 },
  { source: "Aluminum", product: "Recycled aluminum", unitPrice: 1796, amount: 20594 },
  { source: "Copper", product: "99% copper", unitPrice: 11727, amount: 7019 },
  { source: "Glass", product: "Glass pozzolan", unitPrice: 100, amount: 4389 },
  { source: "Silicon", product: "Metallurgical silicon", unitPrice: 1500, amount: 2993 },
] as const;

function RevenuePerMW() {
  const total = revenuePerMW.reduce((sum, { amount }) => sum + amount, 0);
  return <div className={s.revenue}>
    <strong>${total.toLocaleString("en-US")}</strong>
    <span>Estimated gross revenue per MW processed</span>
    <table>
      <thead><tr>
        <th scope="col">Source</th>
        <th scope="col">Qty (t)</th>
        <th scope="col">Product</th>
        <th scope="col">Unit Price (USD/t)</th>
        <th scope="col">Share</th>
        <th scope="col">Revenue (USD)</th>
      </tr></thead>
      <tbody>{revenuePerMW.map(({ source, product, unitPrice, amount }) => {
        const tons = amount / unitPrice;
        const share = amount / total * 100;
        return <tr key={source}>
          <th scope="row">{source}</th>
          <td data-label="Qty (t)">{tons.toLocaleString("en-US", { maximumSignificantDigits: 4 })}</td>
          <td data-label="Product">{product}</td>
          <td data-label="Unit Price (USD/t)">${unitPrice.toLocaleString("en-US")}</td>
          <td data-label="Share"><i aria-hidden="true"><span style={{width: share + "%"}} /></i>{share.toFixed(1)}%</td>
          <td data-label="Revenue (USD)">${amount.toLocaleString("en-US")}</td>
        </tr>;
      })}</tbody>
    </table>
    <div>Quantities are approximate metric tons (t) per MW, calculated from revenue and June 2026 unit prices. The model values recovered silver at 85% of the spot price and excludes additional revenue from upcycling, traceability and ESG reporting.</div>
  </div>;
}

const charts = {
  overview: [null, <img src="/images/les-mees-solar-panels.webp" alt="Rows of solar panels at Les Mées" />],
  profile: [null, <Markets world={globalMarket} markets={regionalMarkets} />],
  mission: [null, <SolarCycle />],
  opportunity: ["Projected panel retirements by market", <RetirementPressure />],
  "recycling-costs": ["PV Circulator recycling cost and silver concentration targets", <RecyclingCosts />],
  "regulatory-drivers": [null, <PolicyTable />],
  economics: ["Estimated recycling revenue per MW processed", <RevenuePerMW />],
  offtake: ["Offtake coverage", <Matrix rows={[
    ["Market","Qualifying materials","Glass"],
    ["United States","Supported","Supported"],["Australia","Supported","—"],["European Union","Supported","—"],["United Kingdom","Supported","—"],["Canada","Supported","—"],["Japan","Supported","—"],
  ]}/>],
  materials: ["Development pipeline", <Matrix rows={[
    ["Input","Application","Status"],["Glass","Pozzolan","In development"],["Cell powder","Silver and hydrogen","In development"],["EVA","Foam","In development"],["Silicon or glass","Silicates for carbon capture","Planning"],
  ]}/>],
  reef: ["Research concept · no active trial", <>
    <img loading="lazy" src="/images/materials/09_silicates_carbon_sequestration.png" alt="Aerial view of a rocky coastline" />
    <div className={s.flow}><b>Silicon or glass</b> → <b>Sodium silicate</b> → <b>Potential water treatment</b></div>
  </>],
  equipment: ["Panel compatibility", <>
    <img loading="lazy" src="/images/pvc-machine.webp" alt="PV Circulator recycling line" />
    <Matrix rows={[["Configuration","Panel type"],["PV Circulator","Intact modules"],["With PLUS","Broken or glass-glass modules"]]}/>
  </>],
  scale: ["Pooling supply across sites", <Merge inputs={["Recycler A","Recycler B","Recycler C"]} output="Combined shipments to industrial buyers"/>],
  roadmap: ["Operating and planned markets", <div className={s.map}>
    <img loading="lazy" src="/images/home-footprint.svg" alt="World map" />
    <span>California<br/>Operating</span><span>Australia<br/>Planned 2027</span>
  </div>],
  people: ["From research to deployment", <Steps rows={[
    ["Research","National University of Tainan"],["2022","Research team founds TSGC"],["Industrial equipment","PV Circulator"],["Commercial recycling","California operations"],
  ]}/>],
  principles: ["Operating priorities", <Matrix rows={[
    ["Principle","Measure"],["Economics","Cost and value per panel"],["Quality","Material purity"],["Traceability","Origin and destination"],["Transparency","Commercial or research status"],
  ]}/>],
  uncertainty: ["Indicators for due diligence", <Matrix rows={[
    ["Question","Evidence to review"],["Utilization","Monthly receipts and production logs"],["Equipment adoption","Orders and commissioning records"],["Material sales","Accepted volumes and net proceeds"],["Market risk","Supply contracts and resale prices"],
  ]}/>],
  definitions: ["Measurement basis", <Matrix rows={[
    ["Metric","Numerator","Denominator"],["Recovery rate","Recovered mass","Input panel mass"],["Throughput","Panels processed","Minutes of operation"],["Energy per panel","Process electricity","Panels processed"],
  ]}/>],
  inquiry: ["Request and review process", <Steps rows={[
    ["Send a request","Organization, target market and investment questions"],["Personal review","Scope and relevant information"],["Confidentiality","Agreement where required"],["Follow-up","Discuss panel supply, processing costs and buyer demand"],
  ]}/>],
} satisfies Record<string,[string | null,ReactNode]>;

export type ChartId = keyof typeof charts;
export function Chart({id}: {id:ChartId}) {
  const [heading,graphic] = charts[id];
  return <figure className={s.figure} aria-label={heading ?? undefined}>{graphic}</figure>;
}
