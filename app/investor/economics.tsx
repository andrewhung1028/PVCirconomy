import { cache } from "react";
import { model } from "../../lib/our-solution/model";
import { labels, parameter, scenarioPanelWeightLb, solutionCodes } from "../../lib/our-solution/parameters";
import { loadSolutionOperatingData } from "../../server/our-solution/public-view";
import { EconomicsViews } from "./economics-views";
import { RevenueChart } from "./company-revenue";
import { silverUrls, siliconUrl, westmetallUrl } from "../../server/metal-prices/service";
import { companyMaterials, expansionLines, linePrice, mwPerLine } from "./revenue-model";
import s from "./charts.module.css";
import us from "./us-fees.module.css";

const loadCompanyMaterials = cache(async () => {
  const scenario = await equipmentScenario();
  if (!scenario) return null;
  return companyMaterials(scenario.prices, parameter(scenario.data, 9, "Grams per troy ounce"));
});

type Materials = NonNullable<Awaited<ReturnType<typeof loadCompanyMaterials>>>;
const usd = (value: number) => "$" + Math.round(value).toLocaleString("en-US");

function MaterialTable({ materials, lines }: { materials: Materials; lines: number }) {
  const { products, perMW, silverKg, silverSalePrice, prices: { Silver, Copper, Silicon, Glass } } = materials;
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
      In this scenario, PV Circonomy buys cell powder under offtake agreements, extracts {silverKg} kg of silver per MW and sells it at 99% of ${Silver.price.toFixed(4)} (<a href={silverUrls(Silver.asOf)[0]}>XAG/USD spot</a> · {quoteDate(Silver.asOf)}), or ${silverSalePrice.toFixed(4)} per troy ounce.{" "}
      <a href={westmetallUrl("Copper", Copper.asOf)}>LME three-month copper</a> is {unitUSD(Copper.price)}/t ({quoteDate(Copper.asOf)}).{" "}
      <a href={siliconUrl}>SMM East China #553 silicon</a> is {unitUSD(Silicon.price)}/t ({quoteDate(Silicon.asOf)}).{" "}
      We use the same month-end benchmarks as the <a href="#economics">recycler example</a>. Glass uses the {Glass.asOf} U.S. cement mill value of {usd(Glass.price)}/t (USGS).
      The example assumes buyers for all four products and <a href="#offtake">U.S. glass offtake</a>. Figures are rounded.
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

export async function CustomerSummary() {
  const materials = await loadCompanyMaterials();
  if (!materials) return null;
  const { fees, sales, silver, total } = materials.customer;
  return <>
    <p>At $10 per panel, a recycler collects about {usd(fees)} in processing fees per MW. Selling finished products adds an estimated {usd(sales)} before costs.</p>
    <p><strong>The recycler extracts the silver.</strong> The equipment buyer processes its own cell powder and sells the recovered silver at an assumed 95% of the XAG/USD spot price. Silver accounts for about {Math.round(silver / total * 100)}% of gross revenue.</p>
  </>;
}

async function RevenuePerMW() {
  const materials = await loadCompanyMaterials();
  if (!materials) return null;
  const { customer: { rows, total, silverSalePrice }, prices: { Silver, Aluminium }, silverKg } = materials;
  return <div className={s.revenue}>
    <strong>{usd(total)}</strong>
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
      <tbody>{rows.map(({ source, product, unitPrice, amount, tonnes: tons }) => {
        const share = amount / total * 100;
        return <tr key={source}>
          <th scope="row">{source}</th>
          <td data-label="Qty">{source === "Silver" ? (tons * 1000).toFixed(1) + " kg" : tons.toLocaleString("en-US", { maximumSignificantDigits: 4 }) + " t"}</td>
          <td data-label="Product">{product}</td>
          <td data-label="Unit Price (USD/t)">{unitUSD(unitPrice)}</td>
          <td data-label="Share"><i aria-hidden="true"><span style={{width: share + "%"}} /></i>{share.toFixed(1)}%</td>
          <td data-label="Revenue (USD)">{usd(amount)}</td>
        </tr>;
      })}</tbody>
    </table>
    <div>One MW represents about 3,333 panels at 300 W and 20 kg each. The recycler sells {silverKg} kg of silver per MW at 95% of ${Silver.price.toFixed(4)} (<a href={silverUrls(Silver.asOf)[0]}>XAG/USD spot</a> · {quoteDate(Silver.asOf)}), or ${silverSalePrice.toFixed(4)} per troy ounce. Aluminum uses <a href={westmetallUrl("Aluminium", Aluminium.asOf)}>LME cash</a> ({quoteDate(Aluminium.asOf)}). Copper, silicon and glass use the <a href="#company-revenue">same benchmarks as PV Circonomy</a>. Gross revenue excludes processing costs and any additional premiums.</div>
    <a className={us.calculate} href="/business-case/?market=US">Calculate your business case →</a>
  </div>;
}

function dollars(n: number) {
  const amount = "$" + Math.round(Math.abs(n)).toLocaleString("en-US");
  return n < 0 ? <span className={us.negative}>−{amount}</span> : amount;
}
const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

const unitUSD = (n: number) => "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2 });
const quoteDate = (asOf: string) => asOf.length === 4 ? asOf : date.format(new Date(asOf));

// Keep the operator and owner examples on the same U.S. assumptions.
export const equipmentScenario = cache(async () => {
  const source = await loadSolutionOperatingData("US");
  if (!source) return null;
  const { data, prices } = source;
  const { solutions, panelsPerMw, annualPanels, perCapitaKg } = model(data, prices);
  return { data, prices, solutions, panelsPerMw, perCapitaKg, annualMW: annualPanels / panelsPerMw };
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
    return name + " · " + (quote.workbookValue ? "model reference price" : quoteDate(quote.asOf));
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
