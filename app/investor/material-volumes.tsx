"use client";

import { useState } from "react";
import s from "./charts.module.css";

// Reference module composition in the investor unit economics example.
const materials = [
  ["Glass", 70], ["EVA", 5], ["Backsheet (PVDF)", 2.5], ["Silicon", 3.5], ["Silver", 0.05],
] as const;

export function MaterialVolumes() {
  const [lines, setLines] = useState(1);
  const mw = lines * 100;
  const mass = mw * 1_000_000 / 300 * 20 / 1000;
  return <div className={s.volumes}>
    <div>Recycling lines in this scenario</div>
    <div role="group" aria-label="Number of recycling lines">
      {[1,10,100,1000].map(n=><button key={n} type="button" aria-pressed={n===lines}
        onClick={()=>setLines(n)}>{n.toLocaleString("en-US")}</button>)}
    </div>
    <div aria-live="polite" aria-atomic="true">
      <strong>{mw >= 1000 ? mw/1000+" GW" : mw+" MW"} per year</strong>
      {Math.round(mass).toLocaleString("en-US")} metric tons of incoming panels
      <table>
        <thead><tr><th>Material</th><th>By weight</th><th>Metric tons/year</th></tr></thead>
        <tbody>{materials.map(([name,share])=><tr key={name}>
          <th scope="row">{name}</th><td>{share}%</td>
          <td>{(mass*share/100).toLocaleString("en-US",{maximumFractionDigits:name==="Silver"?2:0})}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <div>Illustrative input at 100 MW per line per year, assuming 300 W and 20 kg per panel. Selected materials only. Backsheet content uses a 2.5% PVDF assumption. Actual panel composition varies.</div>
  </div>;
}
