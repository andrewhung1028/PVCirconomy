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
  const [lines, setLines] = useState(10);
  const mass = lines * tonsPerLine;
  const capacity = lines * annualMW;
  const usableEVA = lines * monthlyEVA;
  const orders = Math.floor(usableEVA / orderTons);
  const previousSupply = (lines - 1) * monthlyEVA;
  const gap = orders * orderTons - previousSupply;
  const nextOrder = (orders + 1) * orderTons;
  const extraLines = Math.ceil((nextOrder - usableEVA) / monthlyEVA);

  return <div className={s.volumes}>
    <div>Participating lines · Example based on monthly EVA orders of {orderTons} metric tons each</div>
    <div role="group" className={s.lineChoices} aria-label="Number of recycling lines">
      {[1, 10, 100, 1000].map(n => <button key={n} type="button" aria-pressed={n === lines}
        onClick={() => setLines(n)}>{fmt(n)}</button>)}
    </div>
    <div aria-live="polite" aria-atomic="true">
      <div className={s.flywheel}>
        <svg aria-hidden="true" viewBox="0 0 680 360" preserveAspectRatio="none">
          <path d="M478 42 Q570 42 570 114 m-10 -12 10 12 10 -12" />
          <path d="M570 246 Q570 318 478 318 m12 -10 -12 10 12 10" />
          <path d="M202 318 Q110 318 110 246 m-10 12 10 -12 10 12" />
          <path d="M110 114 Q110 42 202 42 m-12 -10 12 10 -12 10" />
        </svg>
        <div className={s.lines}><b>{fmt(lines)} {lines === 1 ? "line" : "lines"}</b>in the network</div>
        <div className={s.pooled}><b>{fmt(usableEVA)} t</b>of EVA per month</div>
        <div className={s.orders}><b>{fmt(orders)} {orders === 1 ? "order" : "orders"}</b>{orderTons} t {orders > 1 ? "each" : "minimum"}</div>
        <div className={s.outlet}><b>Offtake</b>and referrals can attract new recyclers</div>
        <img loading="lazy" src="/images/pv-infinity.svg" alt="" />
      </div>
      <div className={s.threshold}>
        {gap > 0
          ? <>With {fmt(lines - 1)} lines, monthly supply falls {fmt(gap)} t short of {fmt(orders * orderTons)} t. <b>One more line adds {fmt(monthlyEVA)} t</b>, enough to fill {orders === 1 ? "the first" : "another"} monthly order.</>
          : <>The network needs {fmt(nextOrder - usableEVA)} t more to reach {fmt(nextOrder)} t per month. <b>{extraLines === 1 ? "One more line" : fmt(extraLines) + " more lines"}</b> could close the gap.</>}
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
