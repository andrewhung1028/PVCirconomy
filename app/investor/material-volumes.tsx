"use client";

import { useState } from "react";
import s from "./charts.module.css";

// Illustrative reference module, as in the per-MW economics example.
const materials = [
  ["Glass", 70], ["EVA", 5], ["Backsheet (PVDF)", 2.5], ["Silicon", 3.5], ["Silver", 0.05],
] as const;
const tonsPerLine = 100 * 1_000_000 / 300 * 20 / 1000;
const monthlyEVA = tonsPerLine * 0.05 * 0.9 * 0.85 / 12;
const fmt = (n:number) => n.toLocaleString("en-US", {maximumFractionDigits:2});

export function MaterialVolumes() {
  const [order, setOrder] = useState(100);
  const [lines, setLines] = useState(1);
  const needed = Math.ceil(order / monthlyEVA);
  const mass = lines * tonsPerLine;
  const max = 260;

  return <div className={s.volumes}>
    <div>Example monthly EVA order · metric tons</div>
    <div role="group" aria-label="Illustrative monthly EVA order in metric tons">
      {[50,100,200].map(n=><button key={n} type="button" aria-pressed={n===order}
        onClick={()=>setOrder(n)}>{n} t</button>)}
    </div>
    <div aria-live="polite" aria-atomic="true">
      <strong>{needed} lines</strong>
      <div>{fmt((needed-1)*monthlyEVA)} t from {needed-1} lines falls short. With {needed} lines, supply reaches {fmt(needed*monthlyEVA)} t.</div>
    </div>
    <div className={s.orderChart} role="img" aria-label={`Each line contributes 21.25 metric tons per month. The first ${needed} lines together meet the ${order} ton target.`}>
      {Array.from({length:10},(_,i)=> <div key={i} style={{height:(i+1)*monthlyEVA/max*100+"%"}}
        data-hit={i+1===needed}><span>{i+1}</span></div>)}
      <b style={{bottom:order/max*100+"%"}}><span>{order} t order</span></b>
    </div>
    <div className={s.axis}>Participating lines</div>
    <div className={s.fine}>Hypothetical order size. Each line processes 100 MW/year with 5% EVA by weight, 90% recovery and 85% usable yield after recovery. Assumes even monthly supply and full participation.</div>
    <details>
      <summary>Explore annual material inputs by line count</summary>
      <div role="group" aria-label="Number of recycling lines">
        {[1,10,100,1000].map(n=><button key={n} type="button" aria-pressed={n===lines}
          onClick={()=>setLines(n)}>{fmt(n)}</button>)}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <b>{lines>=10 ? lines/10+" GW" : "100 MW"} per year</b> · {fmt(Math.round(mass))} metric tons of incoming panels
        <table>
          <thead><tr><th>Material</th><th>By weight</th><th>Metric tons/year</th></tr></thead>
          <tbody>{materials.map(([name,share])=><tr key={name}>
            <th scope="row">{name}</th><td>{share}%</td>
            <td>{(mass*share/100).toLocaleString("en-US",{maximumFractionDigits:name==="Silver"?2:0})}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <div className={s.fine}>Before losses, assuming 300 W and 20 kg per panel. Selected materials only. Backsheet content uses a 2.5% PVDF assumption. Actual panel composition varies.</div>
    </details>
  </div>;
}
