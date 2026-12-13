import { MaterialVolumes } from "./material-volumes";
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
    <tbody>{body.map(([key,...values])=><tr key={key + values[0]}><th scope="row">{key}</th>
      {values.map((value,i)=><td key={i}>{value}</td>)}</tr>)}</tbody>
  </table>;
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
  "economic-advantage": ["Operating profit by processing fee in Japan", <FeeComparison />],
  offtake: ["Offtake coverage", <Matrix rows={[
    ["Market","Qualifying materials","Glass"],
    ["United States","Supported","Supported"],["Australia","Supported","—"],["European Union","Supported","—"],["United Kingdom","Supported","—"],["Canada","Supported","—"],["Japan","Supported","—"],
  ]}/>],
  aggregation: ["Annual material content by line count", <MaterialVolumes />],
  materials: ["Potential industrial uses under development", <Matrix rows={[
    ["Recovered input","Product in development","Potential use"],
    ["Glass","Glass pozzolan","Partial cement replacement in concrete"],
    ["Cell powder","Refined silver","Electronics and solar cells"],
    ["Silicon in cell powder","Hydrogen","On-site fuel cells"],
    ["Silicon in cell powder","Sodium silicate","Industrial chemicals"],
    ["EVA","Recycled foam","Footwear and consumer goods"],
  ]}/>],
  traceability: ["Illustrative recycling record for 1 MW", <>
    <Matrix rows={[
      ["Example batch","1 MW of retired panels"],
      ["Panels received","≈3,333 at 300 W each"],
      ["Incoming weight","≈66.7 metric tons at 20 kg per panel"],
      ["Recovery by weight","99.3% assumed"],
      ["Recovered material","≈66.2 metric tons"],
      ["Separation energy","Under 1 kWh per panel"],
      ["Destination record","Recipient and next use for each material"],
    ]}/>
    <div className={s.example}>Illustrative figures. An actual record uses the facility’s measurements and shipment details.</div>
  </>],
  scale: ["Responsibilities by operating model", <Matrix rows={[
    ["Responsibility","California facility","Local equipment buyer"],
    ["Site and permits","PV Circonomy","Local operator"],
    ["Equipment owner","PV Circonomy","Local operator"],
    ["Panel supply","Local customers","Local collection partners"],
    ["Separation","PV Circulator","PV Circulator"],
    ["Material sales","PV Circonomy","Local buyers or agreed offtake"],
    ["Batch records","EasyCycle","EasyCycle"],
  ]}/>],
  advantage: ["Performance measures and their relevance to buyers", <Matrix rows={[
    ["Measure","PV Circulator","Why it matters"],
    ["Recovery by weight","99.3% (SGS test)","Material available for reuse or further processing"],
    ["Glass purity",">99%","Ability to meet buyer specifications"],
    ["Silver in cell powder","≈1.4% by weight","Less material to ship per kg of contained silver"],
    ["Separation energy","<1 kWh per panel","Electricity cost per batch"],
    ["Rated throughput","1 panel per minute","Production scheduling"],
  ]}/>],
  roadmap: ["Operating and planned markets", <div className={s.map}>
    <img loading="lazy" src="/images/home-footprint.svg" alt="World map" />
    <span>California<br/>Operating</span><span>Australia<br/>Planned 2027</span>
  </div>],
  people: ["Team milestones", <Steps rows={[
    ["Research","The team studies panel separation at National University of Tainan."],
    ["Company formation","The researchers found TSGC in 2022."],
    ["Equipment design","PV Circulator earns recognition at the 2024 CES Innovation Awards."],
    ["Commercial operations","The Menifee team processes retired panels in California."],
  ]}/>],
  inquiry: ["Project and partnership inquiries", <div className={s.contact}>
    <a href="/recycling/">Request recycling service →</a>
    <a href="/pv-circulator/">Explore PV Circulator →</a>
    <a href="/support/">Discuss material offtake →</a>
    <a href="/easycycle/">Explore EasyCycle →</a>
  </div>],
} satisfies Record<string,[string | null,ReactNode]>;

export type ChartId = keyof typeof charts;
export function Chart({id}: {id:ChartId}) {
  const [heading,graphic] = charts[id];
  return <figure className={s.figure} aria-label={heading ?? undefined}>{graphic}</figure>;
}

// Japanese operator scenario. Profit is in units of ¥10,000 per MW.
const fees = [0, 25, 50, 75, 100, 125, 150];
const routes = [
  { name: "Shredding", color: "#62686d", profit: [-89, 78, 245, 411, 578, 745, 911] },
  { name: "Thermal processing", color: "#b65308", profit: [501, 667, 834, 1001, 1167, 1334, 1501] },
  { name: "PV Circulator", color: "#006bbd", profit: [1100, 1266, 1433, 1600, 1766, 1933, 2100] },
];

function FeeComparison() {
  const x = (fee: number) => fee / 150 * 100;
  const y = (profit: number) => (2500 - profit) / 3000 * 100;
  return <div className={s.fees}>
    <strong>Operating profit per MW (¥10,000)</strong>
    <div>Japan · Before equipment depreciation</div>
    <div className={s.key}>{routes.map(route =>
      <span key={route.name}><i style={{background:route.color}} />{route.name}</span>
    )}</div>
    <div className={s.plot} aria-hidden="true">
      {[-500,0,500,1000,1500,2000,2500].map(tick =>
        <div key={tick} className={s.tick} style={{top:y(tick)+"%",borderColor:tick===0?"#757b80":undefined}}>
          <span>{tick.toLocaleString("en-US")}</span>
        </div>
      )}
      {[26,100,150].map(fee => <i key={fee} style={{left:x(fee)+"%"}} />)}
      {fees.map(fee => <span key={fee} style={{left:x(fee)+"%"}}>{fee}</span>)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {routes.map(route => <polyline key={route.name} fill="none" stroke={route.color}
          strokeWidth={route.name==="PV Circulator"?4:2.5} vectorEffect="non-scaling-stroke"
          points={route.profit.map((value,i)=>[x(fees[i]),y(value)].join(",")).join(" ")} />)}
      </svg>
      {routes.map(route => route.profit.map((profit,i) =>
        <b key={route.name+i} style={{left:x(fees[i])+"%",top:y(profit)+"%",color:route.color}}>
          {profit.toLocaleString("en-US")}
        </b>
      ))}
    </div>
    <div className={s.feeAxis}>Processing fee (¥/kg)</div>
    <div>Japan scenario benchmarks: landfill at ¥26/kg and a Ministry of the Environment reference range of ¥100–150/kg.</div>
    <details>
      <summary>View profit figures by fee</summary>
      <table>
        <thead><tr><th>¥/kg</th>{routes.map(r=><th key={r.name}>{r.name}</th>)}</tr></thead>
        <tbody>{fees.map((fee,i)=><tr key={fee}><th scope="row">{fee}</th>
          {routes.map(r=><td key={r.name}>{r.profit[i].toLocaleString("en-US")}</td>)}
        </tr>)}</tbody>
      </table>
    </details>
  </div>;
}
