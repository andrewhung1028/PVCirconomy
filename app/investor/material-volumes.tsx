"use client";

import { useState } from "react";
import s from "./charts.module.css";

// Illustrative reference module, as in the per-MW economics example.
const materials = [
  { name: "Glass", share: 70 },
  { name: "EVA", share: 5, image: "eva" },
  { name: "Backsheets", share: 2.5, image: "backsheet" },
  { name: "Silicon in cells", share: 3.5, image: "cells" },
  { name: "Silver", share: 0.05 },
];
const tonsPerLine = 100 * 1_000_000 / 300 * 20 / 1000;
const monthlyEVA = tonsPerLine * 0.05 * 0.9 * 0.85 / 12;
const fmtTons = (n: number) => Math.round(n).toLocaleString("en-US");
const fmt = (n:number) => n.toLocaleString("en-US", {maximumFractionDigits:2});

// Terms match the public PV Circulator equipment offer in pv-business-model.tsx.
const offtakeMaterials = [
  { name: "EVA", image: "eva", terms: "No offtake fee" },
  { name: "Backsheets", image: "backsheet", terms: "No offtake fee" },
  { name: "Cell powder", image: "cells", terms: "We buy it" },
];

export function OfftakeFlow() {
  const [order, setOrder] = useState(100);
  const needed = Math.ceil(order / monthlyEVA);

  return <div id="aggregation" className={s.volumes}>
    <div className={s.offerTitle}>We supply the line. We also take the materials.</div>
    <div>In supported markets, PV Circulator customers can arrange offtake for batches that meet agreed specifications and minimum quantities.</div>
    <div className={s.samples}>
      {offtakeMaterials.map(({ name, image, terms }) =>
        <div key={name}>
          <img loading="lazy" src={`/images/pvc-material-${image}.webp`} alt="" />
          <b>{name}</b>
          {terms}
        </div>
      )}
    </div>
    <div className={s.exampleLabel}>Example monthly EVA order · metric tons</div>
    <div aria-live="polite" aria-atomic="true">
      <div className={s.pooling}>
        <div>
          <svg viewBox="0 0 80 48" aria-hidden="true">
            {Array.from({ length: needed }, (_, i) => {
              const y = 4 + i * 40 / (needed - 1);
              return <path key={i} d={`M4 ${y} H18 C42 ${y} 42 24 62 24 H76`} />;
            })}
          </svg>
          <b>{needed} recyclers</b>
          <span>{fmt(monthlyEVA)} t each</span>
        </div>
        <div>
          <img loading="lazy" src="/images/pv-infinity.svg" alt="" />
          <b>PV Circonomy</b>
          <span>{fmt(needed * monthlyEVA)} t pooled</span>
        </div>
        <div>
          <svg viewBox="0 0 62 48" aria-hidden="true">
            <path d="M4 44V21L21 11V21L38 11V21H45L46 4H55L56 21H58V44Z" />
            <path d="M13 32H19M28 32H34M43 32H49" />
          </svg>
          <b>1 manufacturer</b>
          <span>{order} t order</span>
        </div>
      </div>
      <div>One recycler would need about {(order / monthlyEVA).toFixed(1)} months to accumulate {order} t. By pooling EVA of the same grade, we could fill that order <b>every month.</b></div>
    </div>
    <details className={s.orderSettings}>
      <summary>Change the order size and review assumptions</summary>
      <div role="group" aria-label="Illustrative monthly EVA order in metric tons">
        {[50, 100, 200].map(n => <button key={n} type="button" aria-pressed={n === order}
          onClick={() => setOrder(n)}>{n} t</button>)}
      </div>
      <div className={s.fine}>Each recycler runs one line at 100 MW per year. Panels weigh 20 kg each at 300 W, with 5% EVA by weight. We assume 90% recovery, 85% usable yield after recovery, even monthly supply, and full participation. Actual shipments depend on the offtake agreement.</div>
    </details>
  </div>;
}

export function MaterialVolumes() {
  const [lines, setLines] = useState(10);
  const mass = lines * tonsPerLine;
  const usableEVA = lines * monthlyEVA;
  const orders = Math.floor(usableEVA / 100);
  return <div className={s.volumes}>
    <div>Local lines in the network · Illustrative 100 MW per line per year</div>
    <div role="group" aria-label="Number of recycling lines">
      {[1, 10, 100, 1000].map(n => <button key={n} type="button" aria-pressed={n === lines}
        onClick={() => setLines(n)}>{fmt(n)}</button>)}
    </div>
    <div className={s.streamsTotal} aria-live="polite" aria-atomic="true">
      <strong>{lines >= 10 ? lines / 10 + " GW" : "100 MW"} per year</strong>
      <div>{fmtTons(mass)} metric tons of incoming panels before processing</div>
      <div className={s.streams}>
        {materials.filter(m => m.image).map(({name, image, share}) =>
          <div key={name}>
            <img loading="lazy" src={`/images/pvc-material-${image}.webp`} alt="" />
            <b>{fmtTons(mass * share / 100)} t</b>
            {name}
          </div>
        )}
      </div>
      <div className={s.orderExample}>
        <b>{fmt(usableEVA)} t of usable EVA per month</b>
        {orders === 0
          ? "One line falls short of a manufacturer’s 100 t monthly minimum."
          : `By pooling output from ${fmt(lines)} local lines, PV Circonomy could fill ${fmt(orders)} orders of 100 t each month.`}
      </div>
    </div>
    <div className={s.fine}>The three weights above show annual inputs at 300 W and 20 kg per panel. Monthly EVA assumes 90% recovery, 85% usable yield, and full participation. Only qualifying batches enter the offtake network.</div>
    <details>
      <summary>Material shares and annual input weights</summary>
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
