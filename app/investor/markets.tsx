import s from "./markets.module.css";

const markets = [
  {name:"United States", code:"US", gw:310, unit:"GWdc", date:"Q3 2026", source:"SEIA / Wood Mackenzie", x:29, y:31},
  {name:"European Union", code:"EU", gw:406, unit:"GW", date:"Dec 2025", source:"SolarPower Europe", x:54, y:26},
  {name:"Australia", code:"AU", gw:47.9, unit:"GW", date:"30 Jun 2026", source:"APVI / Clean Energy Regulator", x:86, y:73},
];

// Reference module composition from data/our-solution-parameters.json, assumptions 5.
const rows = [
  ["Modules", 100, "Mt"],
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
  if (percent === 100) return amount.toFixed(1);
  return amount.toLocaleString("en-US", {maximumSignificantDigits:unit==="Mt" && amount<1 ? 2 : 3, minimumSignificantDigits:unit==="Mt" && amount>=1 && amount<10 ? 3 : 2});
}

export function Markets() {
  return <div className={s.markets}>
    <div className={s.world} aria-hidden="true">
      <img src="/images/home-footprint.svg" alt="" />
      {markets.map(m=><span key={m.code} style={{left:m.x+"%",top:m.y+"%"}}>{m.name}</span>)}
    </div>
    <table aria-label="Cumulative installed solar capacity and estimated module material content">
      <thead><tr><th scope="col">Installed PV</th>{markets.map(m=>
        <th key={m.code} scope="col"><span>{m.name}</span><strong>{m.gw} {m.unit}</strong>{m.date}</th>)}</tr></thead>
      <tbody>{rows.map(([label,percent,unit])=>
        <tr key={label}><th scope="row">{label}</th>{markets.map(m=>
          <td key={m.code}>{mass(m.gw,percent,unit)} {unit}
            <i aria-hidden="true" style={{width:100*m.gw/406+"%"}}/>
          </td>)}</tr>)}</tbody>
    </table>
    <div className={s.note}>Estimated content of installed modules, not current recycling volumes. Mt = million tonnes · kt = thousand tonnes · t = tonnes.</div>
    <details><summary>Sources and assumptions</summary>
      <div>{markets.map(m=><div key={m.code}>{m.name} · {m.date} · {m.source}</div>)}</div>
      <div>Capacity is shown as reported. Estimates use a 300 W, 20 kg reference panel across all markets. Material shares by weight are {rows.slice(1).map(([name,share])=>name.toLowerCase()+" "+share+"%").join(", ")}. Actual composition varies by technology and year. Bars compare markets within each row.</div>
    </details>
  </div>;
}
