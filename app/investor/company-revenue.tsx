"use client";

import { useState, type ReactNode } from "react";
import { expansionLines, linePrice, mwPerLine, revenueByYear } from "./revenue-model";
import s from "./company-revenue.module.css";

const years = 5;
const initialDeliveries = Array<string>(years).fill(String(expansionLines));
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const exact = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const short = (value: number) => "$" + compact.format(value);
const count = (n: number) => n === 1 ? "1 line" : n + " lines";

export function RevenueChart({ perMW, children }: { perMW: number; children: ReactNode }) {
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
      <small>PV Circonomy revenue</small>
      <h2>How does each new line add to revenue?</h2>
      <p>Selling <strong>{expansionLines} lines a year</strong> at US${linePrice / 1e6} million each brings in <strong>US${expansionLines * linePrice / 1e6} million</strong> in annual equipment sales. Each line starts processing {mwPerLine} MW a year in the year after delivery.</p>
      <p><strong>PV Circonomy extracts the silver.</strong> We buy qualifying cell powder from recyclers under offtake agreements, extract the silver ourselves and sell it at an assumed 99% of the XAG/USD spot price. Material sales also include copper, glass and silicon.</p>

      <div className={s.schedule}>
        <div className={s.row}>
          <strong id="delivery-label">New lines sold each year</strong>
          <button type="button" onClick={reset}>Reset</button>
        </div>
        <div className={s.inputs} role="group" aria-labelledby="delivery-label">
          {deliveries.map((value, index) => <label key={index}>
            Year {index + 1}
            <input type="number" inputMode="numeric" min={0} max={999} step={1} value={value}
              onChange={event => {
                const next = event.currentTarget.value;
                if (/^\d{0,3}$/.test(next)) {
                  setDeliveries(deliveries.map((v, i) => i === index ? next : v));
                }
              }}
              onBlur={() => setDeliveries(deliveries.map((v, i) => i === index ? String(Number(v)) : v))}
            />
          </label>)}
        </div>
      </div>

      <label className={s.share}>
        <span className={s.row}><strong>Material output sold by PV Circonomy</strong><b>{share}%</b></span>
        <input type="range" min={0} max={100} value={share} aria-label="Material output sold by PV Circonomy"
          aria-valuetext={share + "%"} onChange={event => setShare(event.currentTarget.valueAsNumber)} />
      </label>
      <div className={s.note}>At {share}%, material sales add <strong>{exact.format(perMW * mwPerLine * share / 100)}</strong> per operating line each year.</div>
      <details>
        <summary>Material prices and quantities</summary>
        <small>One line at full capacity</small>
        <h3>Annual material value by product</h3>
        {children}
      </details>
    </div>

    <div>
      <figure className={s.chart} aria-label="PV Circonomy equipment and material sales over five years">
        <div className={s.period} role="group" aria-label="Revenue period">
          <button type="button" aria-pressed={!cumulative} onClick={() => setView("annual")}>Annual</button>
          <button type="button" aria-pressed={cumulative} onClick={() => setView("cumulative")}>Cumulative</button>
        </div>
        <div className={s.result} aria-live="polite" aria-atomic="true">
          <strong>US{short(sales.total)}</strong>
          <div>{cumulative ? "Total revenue through year " : "Revenue in year "}{current.year}</div>
          <div className={s.legend}>
            <span>Equipment <b>{short(sales.equipment)}</b></span>
            <span>Materials <b>{short(sales.materials)}</b></span>
          </div>
        </div>
        <div className={s.plot} role="group" aria-label="Select a year to see its revenue breakdown">
          {rows.map((row, index) => {
            const { total, equipment, materials } = row[view];
            const description = `Year ${row.year}, ${count(row.installed)} delivered to date, ${row.supplying} supplying material. ${view} revenue ${exact.format(total)}, equipment ${exact.format(equipment)}, materials ${exact.format(materials)}.`;
            return <button key={row.year} type="button" onClick={() => setSelected(index)}
              aria-pressed={index === selected} aria-label={description} title={description}>
              <span className={s.stack}>
                <b>{short(total)}</b>
                <i style={{ height: materials / peak * 100 + "%" }} />
                <i style={{ height: equipment / peak * 100 + "%" }} />
              </span>
              <b>Year {row.year}</b>
              <span>{row.installed} total</span>
            </button>;
          })}
        </div>
        <figcaption>
          <strong>Year {current.year}</strong> · {count(current.installed)} delivered to date, {current.supplying} supplying material. Select a bar to see the sales mix.
          <div className={s.note}>This illustrative U.S. scenario holds prices constant and excludes recycling fees and aluminum sales. Actual sales depend on throughput and buyer demand.</div>
        </figcaption>
      </figure>
    </div>
  </article>;
}
