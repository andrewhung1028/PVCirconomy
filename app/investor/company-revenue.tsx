"use client";

import { translate, type OurSolutionLocale } from "../../lib/i18n/narrative";
import { useState, type ReactNode } from "react";
import { expansionLines, linePrice, mwPerLine, revenueByYear } from "./revenue-model";
import s from "./company-revenue.module.css";
import overview from "./overview.module.css";

const years = 5;
const initialDeliveries = Array<string>(years).fill(String(expansionLines));
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const exact = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const short = (value: number) => "$" + compact.format(value);

export function RevenueChart({ locale, perMW, powder, shredded, children }: {
  locale: OurSolutionLocale; perMW: number; powder: number; shredded: number; children: ReactNode;
}) {
  const t = translate(locale);
  const count = (n: number) => n === 1 ? t("1 line") : t("{0} lines", n);
  const [deliveries, setDeliveries] = useState(initialDeliveries);
  const [share, setShare] = useState(100);
  const [view, setView] = useState<"annual" | "cumulative">("annual");
  const [selected, setSelected] = useState(years - 1);
  const rows = revenueByYear(deliveries.map(Number), perMW, share);
  const peak = Math.max(1, ...rows.map(row => row[view].total));
  const current = rows[selected];
  const sales = current[view];
  const cumulative = view === "cumulative";

  function reset() {
    setDeliveries(initialDeliveries);
    setShare(100);
    setView("annual");
    setSelected(years - 1);
  }

  return <article className={s.scenario} id="company-revenue">
    <div className={s.controls}>
      <small>{t("PV Circonomy revenue")}</small>
      <h2>{t("How does each new line add to revenue?")}</h2>
      <p>{t("Selling {0} at US${1} million each brings in {2} in annual equipment sales. Each line starts processing {3} MW a year in the year after delivery.", <strong>{t("{0} lines a year", expansionLines)}</strong>, linePrice / 1e6, <strong>{t("US${0} million", expansionLines * linePrice / 1e6)}</strong>, mwPerLine)}</p>
      <dl className={`hn-metrics ${overview.singleMetric} ${s.silver}`}>
        <div>
          <dt>{t("Silver concentration in cell powder vs. shredded material")} ·{" "}
            <a href="#materials">{t("{0}% vs. {1}% by weight", powder.toFixed(3), shredded.toFixed(4))}</a>
          </dt>
          <dd>{Math.round(powder / shredded)}×</dd>
        </div>
      </dl>
      <p>{t("{0} PV Circulator separates the cells from glass and polymers. The powder consists mainly of silicon and silver. Its higher silver concentration and simpler composition mean fewer impurities to remove and less material to refine. In this scenario, we buy qualifying powder and sell silver at 99% of XAG/USD spot. We also sell copper, glass and silicon.", <strong>{t("PV Circonomy extracts the silver.")}</strong>)}</p>
      <div className={s.schedule}>
        <div className={s.row}>
          <strong id="delivery-label">{t("New lines sold each year")}</strong>
          <button type="button" onClick={reset}>{t("Reset")}</button>
        </div>
        <div className={s.inputs} role="group" aria-labelledby="delivery-label">
          {deliveries.map((value, index) => <label key={index}>{t("Year {0}{1}", index + 1, <input type="number" inputMode="numeric" min={0} max={999} step={1} value={value}
              onChange={event => {
                const next = event.currentTarget.value;
                if (/^\d{0,3}$/.test(next)) {
                  setDeliveries(deliveries.map((v, i) => i === index ? next : v));
                }
              }}
              onBlur={() => setDeliveries(deliveries.map((v, i) => i === index ? String(Number(v)) : v))}
            />)}</label>)}
        </div>
      </div>

      <label className={s.share}>
        <span className={s.row}><strong>{t("Material output sold by PV Circonomy")}</strong><b>{share}%</b></span>
        <input type="range" min={0} max={100} value={share} aria-label={t("Material output sold by PV Circonomy")}
          aria-valuetext={share + "%"} onChange={event => setShare(event.currentTarget.valueAsNumber)} />
      </label>
      <div className={s.note}>{t("At {0}%, material sales add {1} per operating line each year.", share, <strong>{exact.format(perMW * mwPerLine * share / 100)}</strong>)}</div>
      <details>
        <summary>{t("Material prices and quantities")}</summary>
        <small>{t("One line at full capacity")}</small>
        <h3>{t("Annual material value by product")}</h3>
        <p>{t("Silver concentration affects the choice and cost of refining. Less feedstock for the same silver content can reduce reagent use and waste treatment costs. Our {0} with National University of Tainan is at laboratory scale. Commercial costs and yields still need validation.", <a href="/material-upcycling/high-purity-silver-recovery/">{t("silver recovery research")}</a>)}</p>
        {children}
      </details>
    </div>

    <div>
      <figure className={s.chart} aria-label={t("PV Circonomy equipment and material sales over five years")}>
        <div className={s.period} role="group" aria-label={t("Revenue period")}>
          <button type="button" aria-pressed={!cumulative} onClick={() => setView("annual")}>{t("Annual")}</button>
          <button type="button" aria-pressed={cumulative} onClick={() => setView("cumulative")}>{t("Cumulative")}</button>
        </div>
        <div className={s.result} aria-live="polite" aria-atomic="true">
          <strong>{t("US{0}", short(sales.total))}</strong>
          <div>{cumulative ? t("Total revenue through year {0}", current.year) : t("Revenue in year {0}", current.year)}</div>
          <div className={s.legend}>
            <span>{t("Equipment {0}", <b>{short(sales.equipment)}</b>)}</span>
            <span>{t("Materials {0}", <b>{short(sales.materials)}</b>)}</span>
          </div>
        </div>
        <div className={s.plot} role="group" aria-label={t("Select a year to see its revenue breakdown")}>
          {rows.map((row, index) => {
            const { total, equipment, materials } = row[view];
            const description = t("Year {0}, {1} delivered to date, {2} supplying material. {3} revenue {4}, equipment {5}, materials {6}.", row.year, count(row.installed), row.supplying, t(view), exact.format(total), exact.format(equipment), exact.format(materials));
            return <button key={row.year} type="button" onClick={() => setSelected(index)}
              aria-pressed={index === selected} aria-label={description} title={description}>
              <span className={s.stack}>
                <b>{short(total)}</b>
                <i style={{ height: materials / peak * 100 + "%" }} />
                <i style={{ height: equipment / peak * 100 + "%" }} />
              </span>
              <b>{t("Year {0}", row.year)}</b>
              <span>{t("{0} total", row.installed)}</span>
            </button>;
          })}
        </div>
        <figcaption>{t("{0} · {1} delivered to date, {2} supplying material. Select a bar to see the sales mix.{3}", <strong>{t("Year {0}", current.year)}</strong>, count(current.installed), current.supplying, <div className={s.note}>{t("This illustrative U.S. scenario holds prices constant and excludes recycling fees and aluminum sales. Actual sales depend on throughput and buyer demand.")}</div>)}</figcaption>
      </figure>
    </div>
  </article>;
}
