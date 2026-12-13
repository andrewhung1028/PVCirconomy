import { Impact } from "./impact";
import { Offtake, SilverLoad, Expansion, Footprints, Milestones } from "./supply";
import { labels as methodNames } from "../../lib/our-solution/parameters";
import us from "./us-fees.module.css";
import { MaterialVolumes } from "./material-volumes";
import { PolicyTable, RecyclingCosts, RetirementPressure } from "./opportunity";
import { SolarCycle } from "./cycle";
import { globalMarket, regionalMarkets } from "./market-data";
import { Markets } from "./markets";
import type { ReactNode } from "react";
import s from "./charts.module.css";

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
    <div>Quantities are approximate metric tons (t) per MW, calculated from revenue and June 2026 unit prices. The model values recovered silver at 85% of the spot price. Product prices assume further processing. Gross revenue excludes processing costs and any additional premiums for upcycling or traceability.</div>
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
  "economic-advantage": ["California recycler EBITDA per MW by processing fee", <FeeComparison />],
  offtake: ["Offtake coverage", <>
    <Offtake />
    <details><summary>View coverage by market</summary><Matrix rows={[
    ["Market","Qualifying materials","Glass"],
    ["United States","Supported","Supported"],["Australia","Supported","—"],["European Union","Supported","—"],["United Kingdom","Supported","—"],["Canada","Supported","—"],["Japan","Supported","—"],
  ]}/></details>
  </>],
  aggregation: ["Annual material content by line count", <MaterialVolumes />],
  materials: ["Potential industrial uses under development", <>
    <SilverLoad />
    <details><summary>Explore applications in development</summary><Matrix rows={[
    ["Recovered input","Product in development","Potential use"],
    ["Glass","Glass pozzolan","Partial cement replacement in concrete"],
    ["Cell powder","Refined silver","Electronics and solar cells"],
    ["Silicon in cell powder","Hydrogen","On-site fuel cells"],
    ["Silicon in cell powder","Sodium silicate","Industrial chemicals"],
    ["EVA","Recycled foam","Footwear and consumer goods"],
  ]}/></details>
  </>],
  traceability: ["Potential uses and sample recycling record for one megawatt", <Impact />],
  scale: ["Responsibilities by operating model", <>
    <Expansion />
    <details><summary>Compare responsibilities</summary><Matrix rows={[
    ["Responsibility","California facility","Local equipment buyer"],
    ["Site and permits","PV Circonomy","Local operator"],
    ["Equipment owner","PV Circonomy","Local operator"],
    ["Panel supply","Local customers","Local collection partners"],
    ["Separation","PV Circulator","PV Circulator"],
    ["Material sales","PV Circonomy","Local buyers or agreed offtake"],
    ["Batch records","EasyCycle","EasyCycle"],
  ]}/></details>
  </>],
  advantage: ["Performance measures and their relevance to buyers", <>
    <Footprints />
    <details><summary>View performance measures</summary><Matrix rows={[
    ["Measure","PV Circulator","Why it matters"],
    ["Recovery by weight","99.3% (SGS test)","Material available for reuse or further processing"],
    ["Glass purity",">99%","Ability to meet buyer specifications"],
    ["Silver in cell powder","≈1.4% by weight","Less material to ship per kg of contained silver"],
    ["Separation energy","<1 kWh per panel","Electricity cost per batch"],
    ["Rated throughput","1 panel per minute","Production scheduling"],
  ]}/></details>
  </>],
  roadmap: ["Operating and planned markets", <>
    <div className={s.map}>
      <img loading="lazy" src="/images/home-footprint.svg" alt="World map" />
      <span>California<br/>Operating</span><span>Australia<br/>Planned 2027</span>
    </div>
    <div className={s.status}>
      <div><b>Japan</b>Market development</div>
      <div><b>Europe</b>Partnerships in progress</div>
      <div><b>Taiwan</b>Hydrogen project planned for late 2027</div>
    </div>
    <div className={s.fine}>The three markets above represent development work and plans. <a href="/solutions/">See deployment status →</a></div>
  </>],
  people: ["From university research to commercial recycling", <Milestones />],
  inquiry: ["Project and partnership inquiries", <div className={s.contact}>
    <div className={s.recap}><b>1 MW</b>About 3,333 retired panels at 300 W each. Where would you start?</div>
    <a href="/recycling/">Recycle panels in California ↗</a>
    <a href="/business-case/">Model a recycling business ↗</a>
    <a href="/support/">Discuss material offtake ↗</a>
    <a href="/easycycle/">Explore EasyCycle ↗</a>
  </div>],
} satisfies Record<string,[string | null,ReactNode]>;

export type ChartId = keyof typeof charts;
export function Chart({id}: {id:ChartId}) {
  const [heading,graphic] = charts[id];
  return <figure className={s.figure} aria-label={heading ?? undefined}>{graphic}</figure>;
}

// December 2026 snapshot from /pv-circulator/?market=US#routes. Keep the
// prices and operating assumptions fixed with the scenario in the adjacent copy.
// Per MW, in the order of solutionCodes. OPEX includes residual disposal.
const california = [
  { materialSales: 21159.051489, opex: 42760.696797 },
  { materialSales: 27943.576726, opex: 35049.818629 },
  { materialSales: 39148.504657, opex: 19380.826148 },
];
const lbPerMW = (1_000_000 / 300) * (20 / 0.45359237);
const feeCases = [0, 5, 10, 15, 20, 25, 30].map(cents => ({
  cents,
  fee: "$" + (cents / 100).toFixed(2),
  earnings: california.map(({ materialSales, opex }) =>
    Math.round(materialSales + lbPerMW * cents / 100 - opex)
  ),
}));
const dollars = (value: number) => (value < 0 ? "−$" : "$") + Math.abs(value).toLocaleString("en-US");

function FeeComparison() {
  return <div className={us.comparison}>
    <fieldset>
      <legend>Processing fee per pound</legend>
      <div className={us.choices}>
        {feeCases.filter(({cents}) => cents % 10 === 0).map(({ cents, fee, earnings }) => {
          const minimum = Math.min(0, ...earnings);
          const range = Math.max(...earnings) - minimum;
          return <div key={cents} className={us.choice}>
            <label>
              <input type="radio" name="ca-fee" value={fee} defaultChecked={cents === 0} />
              <span>{fee}</span>
            </label>
            <div className={us.result} aria-live="polite">
              <strong>{dollars(earnings[2])}</strong>
              <div>Modeled recycler EBITDA per MW with PV Circulator</div>
              {earnings.map((value, i) =>
                <div key={methodNames[i]} className={us.route}>
                  <div><span>{methodNames[i]}</span><b>{dollars(value)}</b></div>
                  <div className={us.track} aria-hidden="true">
                    <span style={{
                      left: (Math.min(0, value) - minimum) * 100 / range + "%",
                      width: Math.abs(value) * 100 / range + "%",
                    }} />
                    <i style={{ left: -minimum * 100 / range + "%" }} />
                  </div>
                </div>
              )}
            </div>
          </div>;
        })}
      </div>
    </fieldset>
    <div className={us.note}>California · 50 MW/year · 300 W and 44.1 lb per panel.
      Figures exclude freight, capital spending, interest, taxes, depreciation and amortization.</div>
    <details>
      <summary>Compare all seven fees and view assumptions</summary>
      <table>
        <caption>Modeled recycler EBITDA per MW (USD)</caption>
        <thead><tr><th scope="col">Fee/lb</th>{methodNames.map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{feeCases.map(({fee, earnings}) =>
          <tr key={fee}><th scope="row">{fee}</th>{earnings.map((value,i) =>
            <td key={methodNames[i]}>{dollars(value)}</td>)}</tr>
        )}</tbody>
      </table>
      <div className={us.note}>December 2026 model. Each MW represents about 146,975 lb of panels. We add processing fees to material sales and subtract operating costs, including residue disposal. PV Circulator operators sell the cell powder directly in this scenario.</div>
      <a href="/pv-circulator/?market=US#routes">Explore the current California model →</a>
    </details>
  </div>;
}
