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

export function OrderSize() {
  const [order, setOrder] = useState(100);
  const needed = Math.ceil(order / monthlyEVA);
  const max = 260;

  return <div id="aggregation" className={s.volumes}>
    <div>Manufacturer’s monthly order for recycled EVA · metric tons</div>
    <div role="group" aria-label="Illustrative monthly EVA order in metric tons">
      {[50,100,200].map(n=><button key={n} type="button" aria-pressed={n===order}
        onClick={()=>setOrder(n)}>{n} t</button>)}
    </div>
    <div aria-live="polite" aria-atomic="true">
      <div className={s.orderSupply}>
        <div>One line<strong>{fmt(monthlyEVA)} t<span>/mo</span></strong></div>
        <span aria-hidden="true">→</span>
        <div>{needed} lines combined<strong>{fmt(needed*monthlyEVA)} t<span>/mo</span></strong></div>
      </div>
      <div>One line would take about {(order/monthlyEVA).toFixed(1)} months to fill a {order} t order. <b>Together, {needed} lines could fill it every month.</b></div>
    </div>
    <div className={s.orderChart} role="img" aria-label={`Each line contributes ${fmt(monthlyEVA)} metric tons per month. The first ${needed} lines together meet the ${order} ton target.`}>
      {Array.from({length:10},(_,i)=> <div key={i} style={{height:(i+1)*monthlyEVA/max*100+"%"}}
        data-hit={i+1===needed}><span>{i+1}</span></div>)}
      <b style={{bottom:order/max*100+"%"}}><span>{order} t minimum</span></b>
    </div>
    <div className={s.axis}>Participating lines</div>
    <div>Pooling same-grade batches lets a manufacturer place one recurring order. Larger loads can spread fixed freight costs over more tons.</div>
    <div className={s.fine}>Illustrative monthly supply. Each line processes 100 MW/year with 5% EVA by weight, 90% recovery, and 85% usable yield after recovery. Assumes even monthly supply and full participation.</div>
  </div>;
}

export function MaterialVolumes() {
  const [lines, setLines] = useState(10);
  const mass = lines * tonsPerLine;
  return <div className={s.volumes}>
    <div>Illustrative number of lines · 100 MW per line per year</div>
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
    </div>
    <div className={s.fine}>Hypothetical capacity at 300 W and 20 kg per panel. Figures show material in incoming panels before recovery losses. Actual supply depends on deliveries, recovery, and buyer acceptance.</div>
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
