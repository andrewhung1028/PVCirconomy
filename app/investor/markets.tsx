"use client";

import { useState } from "react";
import s from "./markets.module.css";

// Extend the 2025 average installation pace through September 2026.
const estimateQ3 = (end2025:number, added2025:number) => end2025 + added2025 * 9 / 12;
const world = {name:"World", code:"World", gw:estimateQ3(2973, 698), unit:"GW", estimated:true};
const markets = [
  {name:"United States", code:"US", gw:310, unit:"GWdc", estimated:false, x:29, y:31},
  {name:"European Union", code:"EU", gw:estimateQ3(406, 65.7), unit:"GW", estimated:true, x:54, y:26},
  {name:"Australia", code:"AU", gw:48_809_825 / 1e6, unit:"GW", estimated:false, x:86, y:73},
];

// Reference module composition from data/our-solution-parameters.json, assumptions 5.
const rows = [
  ["Glass", 70, "Mt"],
  ["Aluminum", 17, "Mt"],
  ["Silicon", 3.5, "kt"],
  ["Copper", 1.05, "kt"],
  ["EVA", 5, "kt"],
  ["Silver", 0.05, "t"],
] as const;

function mass(gw:number, percent:number, unit:"Mt"|"kt"|"t") {
  const tonnes = gw * 1e9 / 300 * 20 / 1000 * percent / 100;
  const amount = tonnes / ({Mt:1e6,kt:1e3,t:1}[unit]);
  return amount.toLocaleString("en-US", {maximumSignificantDigits:unit==="Mt" && amount<1 ? 2 : 3, minimumSignificantDigits:unit==="Mt" && amount>=1 && amount<10 ? 3 : 2});
}

type Market = typeof world;

export function Markets() {
  const [market, select] = useState<Market>(world);
  return <div className={s.markets}>
    <div role="group" aria-label="Select a solar market">
      <div className={s.controls}>
        <button type="button" aria-pressed={market === world} onClick={()=>select(world)}>World</button>
        <span>Select a market on the map</span>
      </div>
      <div className={s.world}>
        <img src="/images/home-footprint.svg" alt="" />
        {markets.map(m=><button key={m.code} type="button" aria-pressed={market === m}
          style={{left:m.x+"%",top:m.y+"%"}} onClick={()=>select(m)}><span>{m.name}</span></button>)}
      </div>
    </div>
    <div aria-live="polite" aria-atomic="true">
      <div className={s.summary}>
        <strong>{market.name}</strong>
        <b>{market.gw.toLocaleString("en-US", {maximumFractionDigits:market.estimated ? 1 : 2})} {market.unit}</b>
      </div>
      <div className={s.caption}>Q3 2026 · {market.estimated ? "Estimated cumulative PV capacity" : "Cumulative installed PV"}</div>
      <table aria-label={market.name+" estimated material content"}>
        <thead><tr><th scope="col">Material</th><th scope="col">By weight</th><th scope="col">Estimated mass</th></tr></thead>
        <tbody>{rows.map(([label,percent,unit])=>
          <tr key={label}><th scope="row">{label}</th>
            <td><i aria-hidden="true"><span style={{width:percent+"%"}}/></i>{percent}%</td>
            <td>{mass(market.gw,percent,unit)} {unit}</td>
          </tr>)}</tbody>
      </table>
    </div>
    <div className={s.note}><b>300 W = 20 kg</b> per reference panel. Estimates cover installed modules, not current recycling volumes.</div>
    <details><summary>Sources and assumptions</summary>
      <div>World and EU figures are PV Circonomy estimates for September 30, 2026. We added nine months of installations at the 2025 monthly average to each year-end total. The <a href="https://iea-pvps.org/snapshot-reports/snapshot-2026/">IEA PVPS Snapshot 2026</a> gives the 2025 totals and additions.</div>
      <div>World · 2,973 GW + 75% of 698 GW</div>
      <div>European Union · 406 GW + 75% of 65.7 GW</div>
      <div>United States · Q3 2026 · SEIA / Wood Mackenzie</div>
      <div>Australia · September 2026 · <a href="https://pv-map.apvi.org.au/analyses">APVI / Clean Energy Regulator</a></div>
      <div>World includes all markets. Each GW represents about 66,667 tonnes of modules. Material mass equals module mass times the weight share shown above. Actual composition varies by technology and year. Mt = million tonnes · kt = thousand tonnes · t = tonnes.</div>
    </details>
  </div>;
}
