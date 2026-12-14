"use client";

import { useState } from "react";
import s from "./charts.module.css";

// Illustrative reference module, as in the per-MW economics example.
const materials = [
  { name: "Glass", share: 70 },
  { name: "EVA", share: 5 },
  { name: "Backsheets", share: 2.5 },
  { name: "Silicon in cells", share: 3.5 },
  { name: "Silver", share: 0.05 },
];
const annualMW = 100;
const orderTons = 100;
const tonsPerLine = annualMW * 1_000_000 / 300 * 20 / 1000;
const monthlyEVA = tonsPerLine * 0.05 * 0.9 * 0.85 / 12;
const fmtTons = (n: number) => Math.round(n).toLocaleString("en-US");
const fmt = (n:number) => n.toLocaleString("en-US", {maximumFractionDigits:2});

// Terms match the public PV Circulator equipment offer in pv-business-model.tsx.
const offtakeMaterials = [
  { name: "EVA", image: "eva", terms: "No disposal cost" },
  { name: "Backsheets", image: "backsheet", terms: "No disposal cost" },
  { name: "Cell powder", image: "cells", terms: "Paid" },
  { name: "Glass", image: "glass", terms: "U.S. only" },
];

export function OfftakeMaterials() {
  return <div id="aggregation" className={s.volumes}>
    <div className={s.offerTitle}>Recyclers save on disposal and earn from cell powder.</div>
    <div>In supported markets, PV Circulator customers can arrange offtake for batches that meet agreed specifications and minimum quantities.</div>
    <div className={s.samples}>
      {offtakeMaterials.map(({ name, image, terms }) =>
        <div key={name}>
          <span className={s.samplePhoto}>
            <img className={image === "cells" ? s.powder : undefined}
              loading="lazy" src={`/images/pvc-material-${image}.webp`} alt="" />
          </span>
          <b>{name}</b>
          {terms}
        </div>
      )}
    </div>
  </div>;
}

export function NetworkEffect() {
  return <div className={s.volumes}>
    <div className={s.deployment}>
      <div><b>US$10 million</b>Fundraising target</div>
      <svg viewBox="0 0 80 28" aria-hidden="true"><path d="M0 14H76M63 1l13 13-13 13" /></svg>
      <div><b>10 lines</b>Planned across the U.S. and Europe</div>
    </div>
    <div className={s.spiral}>
      <img src="/images/pv-network-growth.svg" alt="" loading="lazy" />
      <ol>
        <li><b>More lines</b>Local recyclers reach more sites.</li>
        <li><b>Better service</b>Owners get more pickup options.</li>
        <li><b>More panels</b>More owners choose local recycling.</li>
        <li><b>Lower costs</b>Fixed costs spread over more panels.</li>
        <li><b>Higher margins</b>Recyclers can earn more per panel.</li>
        <li><b>Lower fees</b>More projects support the next line.</li>
      </ol>
    </div>
    <details className={s.example}>
      <summary>Compare monthly EVA supply with 9 and 10 lines</summary>
      <OrderExample />
    </details>
  </div>;
}

function OrderExample() {
  const [lines, setLines] = useState(10);
  const mass = lines * tonsPerLine;
  const capacity = lines * annualMW;
  const usableEVA = lines * monthlyEVA;
  const orders = Math.floor(usableEVA / orderTons);
  const previousSupply = (lines - 1) * monthlyEVA;
  const gap = orders * orderTons - previousSupply;
  const nextOrder = (orders + 1) * orderTons;
  const extraLines = Math.ceil((nextOrder - usableEVA) / monthlyEVA);

  return <div>
    <div>Participating lines · Monthly EVA orders of {orderTons} metric tons each</div>
    <div role="group" className={s.lineChoices} aria-label="Number of recycling lines">
      {[1, 9, 10, 100, 1000].map(n => <button key={n} type="button" aria-pressed={n === lines}
        onClick={() => setLines(n)}>{fmt(n)}</button>)}
    </div>
    <div aria-live="polite" aria-atomic="true">
      <div className={s.output}>
        <div><b>{fmt(lines)}</b>{lines === 1 ? "line" : "lines"}</div>
        <div><b>{fmt(usableEVA)} t</b>of EVA per month</div>
        <div><b>{fmt(orders)}</b>full {orderTons} t {orders === 1 ? "order" : "orders"}</div>
      </div>
      <div className={s.threshold}>
        {gap > 0
          ? <>With {fmt(lines - 1)} lines, monthly supply falls {fmt(gap)} t short of {fmt(orders * orderTons)} t. <b>One more line adds {fmt(monthlyEVA)} t</b>, enough to fill {orders === 1 ? "the first" : "another"} monthly order.</>
          : <>With {fmt(lines)} {lines === 1 ? "line" : "lines"}, monthly supply falls {fmt(nextOrder - usableEVA)} t short of {fmt(nextOrder)} t. <b>{extraLines === 1 ? "One more line" : fmt(extraLines) + " more lines"}</b> could close the gap.</>}
      </div>
    </div>
    <div className={s.fine}>Each line processes {annualMW} MW per year in this example. Actual orders depend on buyer demand and material quality.</div>
    <details>
      <summary>See assumptions and annual material volumes</summary>
      <div>{capacity >= 1000 ? fmt(capacity / 1000) + " GW" : fmt(capacity) + " MW"} per year · {fmtTons(mass)} metric tons of incoming panels at 300 W and 20 kg each.</div>
      <div>Each line contributes {fmt(monthlyEVA)} t of usable EVA per month, assuming 5% EVA by weight, 90% recovery, 85% usable yield after recovery, and even monthly supply. Only qualifying batches of the same grade count. We count whole orders within each month.</div>
      <table>
        <thead><tr><th>Material</th><th>By weight</th><th>Metric tons/year</th></tr></thead>
        <tbody>{materials.map(({name, share}) => <tr key={name}>
          <th scope="row">{name}</th><td>{share}%</td>
          <td>{(mass*share/100).toLocaleString("en-US",{maximumFractionDigits:name==="Silver"?2:0})}</td>
        </tr>)}</tbody>
      </table>
      <div className={s.fine}>Selected materials only. Backsheet content uses a 2.5% PVDF assumption. Actual panel composition varies.</div>
    </details>
  </div>;
}
