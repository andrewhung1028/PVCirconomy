import { cache } from "react";
import { model } from "../../lib/our-solution/model";
import { labels, parameter, scenarioPanelWeightLb, solutionCodes } from "../../lib/our-solution/parameters";
import { loadSolutionOperatingData } from "../../server/our-solution/public-view";
import { EconomicsViews } from "./economics-views";
import { RevenueChart } from "./company-revenue";
import { companyMaterials, copper, expansionLines, linePrice, mwPerLine, silicon } from "./revenue-model";
import s from "./charts.module.css";
import us from "./us-fees.module.css";

// Separate June 2026 finished product example, USD per MW of retired modules processed.
const finishedProductsPerMW = [
  { source: "Silver", product: "95% silver", unitPrice: 1872916, amount: 53378 },
  { source: "Aluminum", product: "Recycled aluminum", unitPrice: 1796, amount: 20594 },
  { source: "Copper", unitPrice: 11727, ...copper },
  { source: "Glass", product: "Glass pozzolan", unitPrice: 100, amount: 4389 },
  { source: "Silicon", unitPrice: 1500, ...silicon },
] as const;

const revenuePerMW = [
  { source: "Recycling fees", product: "Panel processing ($10/panel)", unitPrice: 500, amount: 33333 },
  ...finishedProductsPerMW,
] as const;

const loadCompanyMaterials = cache(async () => {
  const scenario = await equipmentScenario();
  if (!scenario) return null;
  const { data, prices: { Silver } } = scenario;
  return {
    ...companyMaterials(Silver.price, parameter(data, 5, "Glass", 1), parameter(data, 9, "Grams per troy ounce")),
    silverSource: Silver.workbookValue ? Silver.source : "XAG/USD spot · " + date.format(new Date(Silver.asOf)),
  };
});

type Materials = NonNullable<Awaited<ReturnType<typeof loadCompanyMaterials>>>;
const usd = (value: number) => "$" + Math.round(value).toLocaleString("en-US");

function MaterialTable({ materials, lines }: { materials: Materials; lines: number }) {
  const { products, perMW, silverKg, silverSalePrice, silverSource, silverPerOunce, cementPerTonne } = materials;
  const annualMW = lines * mwPerLine;
  return <>
    <div>{lines} {lines === 1 ? "line" : "lines"} × {mwPerLine} MW per year × {usd(perMW)} per MW</div>
    <table aria-label="Annual material offtake value after further processing">
      <thead><tr>
        <th scope="col">Finished product</th>
        <th scope="col">Metric tons/year</th>
        <th scope="col">Annual value (USD)</th>
      </tr></thead>
      <tbody>{products.map(({ product, tonnes, amount }) =>
        <tr key={product}>
          <th scope="row">{product}</th>
          <td>{(tonnes * annualMW).toLocaleString("en-US", { maximumFractionDigits: lines === 1 ? 2 : 1 })}</td>
          <td>{usd(amount * annualMW)}</td>
        </tr>
      )}</tbody>
      <tfoot><tr><th scope="row" colSpan={2}>Annual gross offtake value</th><td>{usd(perMW * annualMW)}</td></tr></tfoot>
    </table>
    <div className={s.fine}>
      Silver sales assume {silverKg} kg per MW. We use 99% of ${silverPerOunce.toFixed(4)} ({silverSource}), or ${silverSalePrice.toFixed(4)} per troy ounce.
      Glass pozzolan uses the <a href="https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-cement.pdf">U.S. cement price</a> of {usd(cementPerTonne)} per metric ton.
      Copper and silicon use the <a href="#economics">June 2026 values</a>. The example assumes buyers for all four products after further processing and <a href="#offtake">U.S. glass offtake</a>. Figures are rounded.
    </div>
  </>;
}

export async function CompanyRevenue() {
  const materials = await loadCompanyMaterials();
  if (!materials) return null;
  return <RevenueChart perMW={materials.perMW}>
    <div className={s.materialValue}>
      <MaterialTable materials={materials} lines={1} />
    </div>
  </RevenueChart>;
}

export async function TenLineValue() {
  const materials = await loadCompanyMaterials();
  if (!materials) return null;
  const total = materials.perMW * expansionLines * mwPerLine;
  const silverShare = materials.products[0].amount / materials.perMW;
  return <div className={s.materialValue}>
    <div className={s.equipmentSales}>Capital sought for expansion<strong>US$10 million</strong></div>
    <div className={s.equipmentSales}>
      Estimated one-time equipment sales for {expansionLines} lines
      <strong>US${expansionLines * linePrice / 1e6} million</strong>
    </div>
    <details>
      <summary>
        Annual gross material value at full capacity
        <strong>US${(total / 1e6).toFixed(1)} million</strong>
      </summary>
      <small>Ten-line scenario</small>
      <h4>Annual material value by product</h4>
      <MaterialTable materials={materials} lines={expansionLines} />
    </details>
    <div className={s.fine}>These figures cover one group of ten lines. Silver accounts for about {Math.round(silverShare * 100)}% of annual material value before costs. Gross material value assumes full capacity and does not forecast company revenue. The <a href="#company-revenue">five-year revenue model</a> shows how much PV Circonomy could sell as lines start operating.</div>
  </div>;
}

function RevenuePerMW() {
  const total = revenuePerMW.reduce((sum, { amount }) => sum + amount, 0);
  return <div className={s.revenue}>
    <strong>${total.toLocaleString("en-US")}</strong>
    <span>Estimated gross revenue per MW from fees and finished products</span>
    <table>
      <thead><tr>
        <th scope="col">Source</th>
        <th scope="col">Qty</th>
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
          <td data-label="Qty">{source === "Silver" ? (tons * 1000).toFixed(1) + " kg" : tons.toLocaleString("en-US", { maximumSignificantDigits: 4 }) + " t"}</td>
          <td data-label="Product">{product}</td>
          <td data-label="Unit Price (USD/t)">${unitPrice.toLocaleString("en-US")}</td>
          <td data-label="Share"><i aria-hidden="true"><span style={{width: share + "%"}} /></i>{share.toFixed(1)}%</td>
          <td data-label="Revenue (USD)">${amount.toLocaleString("en-US")}</td>
        </tr>;
      })}</tbody>
    </table>
    <div>One MW represents about 3,333 panels at 300 W and 20 kg each. Unit prices are per metric ton (t). The 28.5 kg of 95% silver product contains about 27.1 kg of silver, valued at 85% of the June 2026 spot price. Product prices assume further processing. Gross revenue excludes processing costs and any additional premiums for upcycling or traceability.</div>
    <a className={us.calculate} href="/business-case/?market=US">Calculate your business case →</a>
  </div>;
}

function dollars(n: number) {
  const amount = "$" + Math.round(Math.abs(n)).toLocaleString("en-US");
  return n < 0 ? <span className={us.negative}>−{amount}</span> : amount;
}
const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

// Keep the operator and owner examples on the same U.S. assumptions.
export const equipmentScenario = cache(async () => {
  const source = await loadSolutionOperatingData("US");
  if (!source) return null;
  const { data, prices } = source;
  const { solutions, panelsPerMw, annualPanels } = model(data, prices);
  return { data, prices, solutions, panelsPerMw, annualMW: annualPanels / panelsPerMw };
});

const number = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });

export async function OperatorEarnings() {
  const scenario = await equipmentScenario();
  if (!scenario) return null;
  const {data, annualMW, solutions} = scenario;
  return <p><strong>What if the processing fee falls to zero?</strong> In a separate {data.scenario.region} model, a recycler processing {number(annualMW)} MW a year sells cell powder directly to a refiner. At $0.00 per pound in fees, the model estimates <strong>{dollars(solutions.PVCIRCULATOR.perMw.ebitda)} in EBITDA per MW</strong> with PV Circulator, before freight. Select “EBITDA by fee” to compare all three methods.</p>;
}

async function FeeComparison() {
  const scenario = await equipmentScenario();
  if (!scenario) return <a href="/business-case/?market=US">Calculate your business case →</a>;
  const { data, prices, solutions, panelsPerMw, annualMW } = scenario;
  const operator = solutions.PVCIRCULATOR.perMw;
  const priceDates = Object.entries(prices).map(([metal, quote]) => {
    const name = metal === "Aluminium" ? "Aluminum" : metal;
    return name + " · " + (quote.workbookValue ? "model reference price" : date.format(new Date(quote.asOf)));
  });
  const weight = scenarioPanelWeightLb(data);
  const referenceFee = parameter(data, 11, "Recovery fee");
  const choices = new Set([0, 0.1, 0.2, 0.3, referenceFee]);
  const fees = [...new Set([...choices, 0.05, 0.15, 0.25])].sort((a,b) => a-b);
  const cases = fees.map(rate => {
    const feeRevenue = rate * weight * panelsPerMw;
    const earnings = solutionCodes.map(code => solutions[code].perMw.ebitda + feeRevenue);
    const revenue = operator.materialRevenue + feeRevenue;
    return { rate, feeRevenue, revenue, earnings, ebitda: operator.ebitda + feeRevenue };
  });
  const values = cases.flatMap(c => c.earnings);
  const min = Math.min(0, ...values);
  const range = Math.max(0, ...values) - min || 1;

  return <div className={us.comparison}>
    <fieldset>
      <legend>{data.scenario.region} · {number(annualMW)} MW/year · Processing fee per pound</legend>
      <div className={us.choices} style={{ gridTemplateColumns: `repeat(${choices.size}, minmax(0, 1fr))` }}>
        {cases.filter(c => choices.has(c.rate)).map(({rate, feeRevenue, revenue, earnings, ebitda}) => {
          const params = new URLSearchParams({
            market: "US", region: data.scenario.region_code,
            panelsPerMonth: String(Math.round(data.scenario.panels_per_month)), fee: rate.toFixed(2),
          });
          return <div key={rate} className={us.choice}>
            <label>
              <input type="radio" name="ca-fee" value={rate} defaultChecked={rate === referenceFee} />
              <span>${rate.toFixed(2)}</span>
            </label>
            <div className={us.result} aria-live="polite">
              <strong>{dollars(ebitda)}</strong>
              <div>Modeled operator EBITDA per MW with PV Circulator</div>
              <dl className={us.math}>
                <div><dt>Processing fees</dt><dd>{dollars(feeRevenue)}</dd></div>
                <div><dt>Material sales</dt><dd>{dollars(operator.materialRevenue)}</dd></div>
                <div><dt>Gross revenue</dt><dd>{dollars(revenue)}</dd></div>
                <div><dt>Operating costs</dt><dd>{dollars(-operator.opex)}</dd></div>
              </dl>
              {earnings.map((value, i) =>
                <div key={labels[i]} className={us.route}>
                  <div><span>{labels[i]}</span><b>{dollars(value)}</b></div>
                  <div className={us.track} aria-hidden="true">
                    <span className={value < 0 ? us.negative : undefined} style={{
                      left: (Math.min(0, value) - min) * 100 / range + "%",
                      width: Math.abs(value) * 100 / range + "%",
                    }} />
                    <i style={{ left: -min * 100 / range + "%" }} />
                  </div>
                </div>
              )}
              <a className={us.calculate} href={"/business-case/?" + params}>Calculate your business case →</a>
            </div>
          </div>;
        })}
      </div>
    </fieldset>
    <div className={us.note}>Equipment buyer scenario · USD per MW. Excludes freight, capital spending, interest, taxes, depreciation, and amortization. Figures may differ by $1 due to rounding.</div>
    <details>
      <summary>Compare fees and review assumptions</summary>
      <small>Processing fees</small>
      <h3>How fees affect operating earnings</h3>
      <table>
        <caption>Modeled operator EBITDA per MW (USD)</caption>
        <thead><tr><th scope="col">Fee/lb</th>{labels.map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{cases.map(({rate, earnings}) =>
          <tr key={rate}><th scope="row">${rate.toFixed(2)}</th>{earnings.map((value,i) =>
            <td key={labels[i]}>{dollars(value)}</td>)}</tr>
        )}</tbody>
      </table>
      <div className={us.note}>The model assumes {number(data.scenario.panels_per_month)} panels per month at {number(1e6 / panelsPerMw)} W and {number(weight)} lb each. It adds processing fees to material sales and subtracts operating costs, including residue disposal. Metal prices can change. The business case calculator lets you vary local costs and volume.</div>
      <div className={us.note}>{priceDates.join(" / ")}</div>
      <a href="/pv-circulator/?market=US#routes">Review the U.S. equipment model →</a>
    </details>
  </div>;
}

export function Economics() {
  return <EconomicsViews revenue={<RevenuePerMW />} fees={<FeeComparison />} />;
}
