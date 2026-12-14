import { translate, localHref, type OurSolutionLocale } from "../../lib/i18n/narrative";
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
  return companyMaterials(scenario.prices, parameter(scenario.data, 9, "Grams per troy ounce"), {
    kgPerMw: scenario.kgPerMw,
    panelsPerMw: scenario.panelsPerMw,
    aluminiumShare: parameter(scenario.data, 5, "Aluminium"),
  });
});

type Materials = NonNullable<Awaited<ReturnType<typeof loadCompanyMaterials>>>;
const usd = (value: number) => "$" + Math.round(value).toLocaleString("en-US");

function MaterialTable({ locale, materials, lines }: { materials: Materials; lines: number } & { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const { products, perMW, silverKg, silverSalePrice, prices: { Silver, Copper, Silicon, Glass } } = materials;
  const annualMW = lines * mwPerLine;
  return <>
    <div>{t("{0} {1} × {2} MW per year × {3} per MW", lines, lines === 1 ? t("line") : t("lines"), mwPerLine, usd(perMW))}</div>
    <table aria-label={t("Annual material offtake value after further processing")}>
      <thead><tr>
        <th scope="col">{t("Finished product")}</th>
        <th scope="col">{t("Metric tons/year")}</th>
        <th scope="col">{t("Annual value (USD)")}</th>
      </tr></thead>
      <tbody>{products.map(({ product, tonnes, amount }) =>
        <tr key={t(product)}>
          <th scope="row">{t(product)}</th>
          <td>{(tonnes * annualMW).toLocaleString("en-US", { maximumFractionDigits: lines === 1 ? 2 : 1 })}</td>
          <td>{usd(amount * annualMW)}</td>
        </tr>
      )}</tbody>
      <tfoot><tr><th scope="row" colSpan={2}>{t("Annual gross offtake value")}</th><td>{usd(perMW * annualMW)}</td></tr></tfoot>
    </table>
    <div className={s.fine}>{t("In this scenario, PV Circonomy buys cell powder under offtake agreements, extracts {0} kg of silver per MW and sells it at 99% of ${1} ({2} · {3}), or ${4} per troy ounce. {5} is {6}/t ({7}). {8} is {9}/t ({10}). We use the same month-end benchmarks as the {11}. Glass uses the {12} U.S. cement mill value of {13}/t (USGS). The example assumes buyers for all four products and {14}. Figures are rounded.", silverKg, Silver.price.toFixed(4), <a href={silverUrls(Silver.asOf)[0]}>{t("XAG/USD spot")}</a>, quoteDate(locale, Silver.asOf), silverSalePrice.toFixed(4), <a href={westmetallUrl("Copper", Copper.asOf)}>{t("LME three-month copper")}</a>, unitUSD(Copper.price), quoteDate(locale, Copper.asOf), <a href={siliconUrl}>{t("SMM East China #553 silicon")}</a>, unitUSD(Silicon.price), quoteDate(locale, Silicon.asOf), <a href="#economics">{t("recycler example")}</a>, Glass.asOf, usd(Glass.price), <a href="#offtake">{t("U.S. glass offtake")}</a>)}</div>
  </>;
}

export async function CompanyRevenue({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const materials = await loadCompanyMaterials();
  if (!materials) return null;
  const scenario = await equipmentScenario();
  if (!scenario) return null;
  const { PVCIRCULATOR, SHREDDING } = scenario.solutions;
  return <RevenueChart locale={locale} perMW={materials.perMW}
    powder={PVCIRCULATOR.silverUpperPct} shredded={SHREDDING.silverUpperPct}>
    <div className={s.materialValue}>
      <MaterialTable locale={locale} materials={materials} lines={1} />
    </div>
  </RevenueChart>;
}

export async function TenLineValue({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const materials = await loadCompanyMaterials();
  if (!materials) return null;
  const total = materials.perMW * expansionLines * mwPerLine;
  const silverShare = materials.products[0].amount / materials.perMW;
  return <div className={s.materialValue}>
    <div className={s.equipmentSales}>{t("Capital sought for expansion{0}", <strong>{t("US$10 million")}</strong>)}</div>
    <div className={s.equipmentSales}>{t("Estimated one-time equipment sales for {0} lines{1}", expansionLines, <strong>{t("US${0} million", expansionLines * linePrice / 1e6)}</strong>)}</div>
    <details>
      <summary>{t("Annual gross material value at full capacity{0}", <strong>{t("US${0} million", (total / 1e6).toFixed(1))}</strong>)}</summary>
      <small>{t("Ten-line scenario")}</small>
      <h4>{t("Annual material value by product")}</h4>
      <MaterialTable locale={locale} materials={materials} lines={expansionLines} />
    </details>
    <div className={s.fine}>{t("These figures cover one group of ten lines. Silver accounts for about {0}% of annual material value before costs. Gross material value assumes full capacity and does not forecast company revenue. The {1} shows how much PV Circonomy could sell as lines start operating.", Math.round(silverShare * 100), <a href="#company-revenue">{t("five-year revenue model")}</a>)}</div>
  </div>;
}

export async function CustomerSummary({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const materials = await loadCompanyMaterials();
  if (!materials) return null;
  const { fees, sales, silver, total } = materials.customer;
  return <>
    <p>{t("At $10 per panel, a recycler collects about {0} in processing fees per MW. Selling finished products adds an estimated {1} before costs.", usd(fees), usd(sales))}</p>
    <p>{t("{0} The equipment buyer processes its own cell powder and sells the recovered silver at an assumed 95% of the XAG/USD spot price. Silver accounts for about {1}% of gross revenue.", <strong>{t("The recycler extracts the silver in this example.")}</strong>, Math.round(silver / total * 100))}</p>
  </>;
}

async function RevenuePerMW({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const materials = await loadCompanyMaterials();
  if (!materials) return null;
  const { customer: { rows, total, silverSalePrice }, prices: { Silver, Aluminium }, silverKg } = materials;
  return <div className={s.revenue}>
    <strong>{usd(total)}</strong>
    <span>{t("Estimated gross revenue per MW from fees and finished products")}</span>
    <table>
      <thead><tr>
        <th scope="col">{t("Source")}</th>
        <th scope="col">{t("Qty")}</th>
        <th scope="col">{t("Product")}</th>
        <th scope="col">{t("Unit Price (USD/t)")}</th>
        <th scope="col">{t("Share")}</th>
        <th scope="col">{t("Revenue (USD)")}</th>
      </tr></thead>
      <tbody>{rows.map(({ source, product, unitPrice, amount, tonnes: tons }) => {
        const share = amount / total * 100;
        return <tr key={t(source)}>
          <th scope="row">{t(source)}</th>
          <td data-label={t("Qty")}>{source === "Silver" ? (tons * 1000).toFixed(1) + " kg" : tons.toLocaleString("en-US", { maximumSignificantDigits: 4 }) + " t"}</td>
          <td data-label={t("Product")}>{t(product)}</td>
          <td data-label={t("Unit Price (USD/t)")}>{unitUSD(unitPrice)}</td>
          <td data-label={t("Share")}><i aria-hidden="true"><span style={{width: share + "%"}} /></i>{share.toFixed(1)}%</td>
          <td data-label={t("Revenue (USD)")}>{usd(amount)}</td>
        </tr>;
      })}</tbody>
    </table>
    <div>{t("One MW represents about 3,333 panels at 300 W and 20 kg each. The recycler sells {0} kg of silver per MW at 95% of ${1} ({2} · {3}), or ${4} per troy ounce. Aluminum uses {5} ({6}). Copper, silicon and glass use the {7}. Gross revenue excludes processing costs and any additional premiums.", silverKg, Silver.price.toFixed(4), <a href={silverUrls(Silver.asOf)[0]}>{t("XAG/USD spot")}</a>, quoteDate(locale, Silver.asOf), silverSalePrice.toFixed(4), <a href={westmetallUrl("Aluminium", Aluminium.asOf)}>{t("LME cash")}</a>, quoteDate(locale, Aluminium.asOf), <a href="#company-revenue">{t("same benchmarks as PV Circonomy")}</a>)}</div>
    <a className={us.calculate} href={localHref(locale, "/business-case/?market=US")}>{t("Calculate your business case →")}</a>
  </div>;
}

function dollars(n: number) {
  const amount = "$" + Math.round(Math.abs(n)).toLocaleString("en-US");
  return n < 0 ? <span className={us.negative}>−{amount}</span> : amount;
}


const unitUSD = (n: number) => "$" + n.toLocaleString("en-US", { maximumFractionDigits: 2 });
const quoteDate = (locale: OurSolutionLocale, asOf: string) => asOf.length === 4 ? asOf :
  new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(asOf));

// Keep the operator and owner examples on the same U.S. assumptions.
export const equipmentScenario = cache(async () => {
  const source = await loadSolutionOperatingData("US");
  if (!source) return null;
  const { data, prices } = source;
  const { solutions, kgPerMw, panelsPerMw, annualPanels, perCapitaKg } = model(data, prices);
  return { data, prices, solutions, kgPerMw, panelsPerMw, perCapitaKg, annualMW: annualPanels / panelsPerMw };
});

const number = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });

export async function OperatorEarnings({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const scenario = await equipmentScenario();
  if (!scenario) return null;
  const {data, annualMW, solutions} = scenario;
  return <p>{t("{0} In a separate {1} model, a recycler processing {2} MW a year sells cell powder directly to a refiner. At $0.00 per pound in fees, the model estimates {3} with PV Circulator, before freight. Select “EBITDA by fee” to compare all three methods.", <strong>{t("What if the processing fee falls to zero?")}</strong>, t(data.scenario.region), number(annualMW), <strong>{t("{0} in EBITDA per MW", dollars(solutions.PVCIRCULATOR.perMw.ebitda))}</strong>)}</p>;
}

async function FeeComparison({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const scenario = await equipmentScenario();
  if (!scenario) return <a href={localHref(locale, "/business-case/?market=US")}>{t("Calculate your business case →")}</a>;
  const { data, prices, solutions, kgPerMw, panelsPerMw, annualMW } = scenario;
  const operator = solutions.PVCIRCULATOR.perMw;
  const priceDates = Object.entries(prices).map(([metal, quote]) => {
    const name = metal === "Aluminium" ? "Aluminum" : metal;
    return t(name) + " · " + (quote.workbookValue ? t("model reference price") : quoteDate(locale, quote.asOf));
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
      <legend>{t("{0} · {1} MW/year · Processing fee per pound", t(data.scenario.region), number(annualMW))}</legend>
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
              <div>{t("Modeled operator EBITDA per MW with PV Circulator")}</div>
              <dl className={us.math}>
                <div><dt>{t("Processing fees")}</dt><dd>{dollars(feeRevenue)}</dd></div>
                <div><dt>{t("Material sales")}</dt><dd>{dollars(operator.materialRevenue)}</dd></div>
                <div><dt>{t("Gross revenue")}</dt><dd>{dollars(revenue)}</dd></div>
                <div><dt>{t("Operating costs")}</dt><dd>{dollars(-operator.opex)}</dd></div>
              </dl>
              {earnings.map((value, i) =>
                <div key={labels[i]} className={us.route}>
                  <div><span>{t(labels[i])}</span><b>{dollars(value)}</b></div>
                  <div className={us.track} aria-hidden="true">
                    <span className={value < 0 ? us.negative : undefined} style={{
                      left: (Math.min(0, value) - min) * 100 / range + "%",
                      width: Math.abs(value) * 100 / range + "%",
                    }} />
                    <i style={{ left: -min * 100 / range + "%" }} />
                  </div>
                </div>
              )}
              <a className={us.calculate} href={localHref(locale, "/business-case/?") + params}>{t("Calculate your business case →")}</a>
            </div>
          </div>;
        })}
      </div>
    </fieldset>
    <div className={us.note}>{t("Equipment buyer scenario · USD per MW. Excludes freight, capital spending, interest, taxes, depreciation, and amortization. Figures may differ by $1 due to rounding.")}</div>
    <details>
      <summary>{t("Compare fees and review assumptions")}</summary>
      <small>{t("Processing fees")}</small>
      <h3>{t("How fees affect operating earnings")}</h3>
      <table>
        <caption>{t("Modeled operator EBITDA per MW (USD)")}</caption>
        <thead><tr><th scope="col">{t("Fee/lb")}</th>{labels.map(name => <th key={t(name)} scope="col">{t(name)}</th>)}</tr></thead>
        <tbody>{cases.map(({rate, earnings}) =>
          <tr key={rate}><th scope="row">${rate.toFixed(2)}</th>{earnings.map((value,i) =>
            <td key={labels[i]}>{dollars(value)}</td>)}</tr>
        )}</tbody>
      </table>
      <div className={us.note}>{t("The model assumes {0} panels per month at {1} W and {2} lb each. It adds processing fees to material sales and subtracts operating costs, including residue disposal. Metal prices can change. The business case calculator lets you vary local costs and volume.", number(data.scenario.panels_per_month), number(1e6 / panelsPerMw), number(weight))}</div>
      <div className={us.note}>{priceDates.join(" / ")}</div>
      <a href={localHref(locale, "/pv-circulator/?market=US#routes")}>{t("Review the U.S. equipment model →")}</a>
    </details>
  </div>;
}

export function Economics({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  return <EconomicsViews locale={locale} revenue={<RevenuePerMW locale={locale} />} fees={<FeeComparison locale={locale} />} />;
}
