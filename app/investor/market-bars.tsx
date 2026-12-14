"use client";

import { translate, type OurSolutionLocale } from "../../lib/i18n/narrative";
import { useState } from "react";
import s from "./opportunity.module.css";

const markets = [
  ["World", "#83878b"], ["Europe", "#57bbd8"], ["United States", "#247ed1"],
  ["Japan", "var(--pv-yellow)"], ["Taiwan", "#df7775"], ["China", "#2db400"],
  ["Australia", "#7b61a8"],
] as const;

export function MarketBars({ locale, pressure}: {pressure: Record<string, Record<string, number>>} & { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const [hidden, setHidden] = useState<string[]>([]);
  const visible = markets.filter(([name]) => !hidden.includes(name));
  const years = Object.keys(pressure.World);
  const peak = Math.max(...visible.flatMap(([name]) => Object.values(pressure[name])));
  const split = peak > 20;
  const upperStep = Math.ceil((peak - 20) / 20) * 5;
  const step = Math.max(1, Math.ceil(peak / 5));
  const ticks = split
    ? [0, 5, 10, 15, 20, ...[1, 2, 3, 4].map(i => 20 + i * upperStep)]
    : [0, 1, 2, 3, 4, 5].map(i => i * step);
  const ceiling = ticks[ticks.length - 1];
  // Leave a visible gap between the two linear ranges.
  const position = (value: number) => !split ? value / ceiling * 100
    : value <= 20 ? value / 20 * 65 : 69 + (value - 20) / (ceiling - 20) * 31;

  return <div className={s.chart}>
    <div>{t("Annual weight of retired panels · kg per person")}</div>
    {split && <div className={s.note}>{t("The scale changes at 20 kg. The upper range (20–{0} kg) is compressed.", ceiling)}</div>}
    <div className={s.plot} role="img" aria-label={t("Annual panel retirements per person, grouped by year. Values are listed in the data table below.")}>
      {ticks.map(tick => <div key={tick} className={s.gridline} style={{bottom:position(tick)+"%"}}><span>{tick}</span></div>)}
      {split && <div className={s.axisBreak} aria-hidden="true" />}
      {years.map(year => <div key={year} className={s.group}>
        {visible.map(([name,color]) => {
          const value = pressure[name][year];
          return <span key={t(name)} title={t("{0}, {1} · {2} kg per person", t(name), year, value.toFixed(2))}
            style={{background:color,height:position(value)+"%"}} />;
        })}
        <b>{year}</b>
      </div>)}
    </div>
    <div className={s.legend} role="group" aria-label={t("Show or hide markets")}>
      {markets.map(([name,color]) => <button key={t(name)} type="button" aria-pressed={!hidden.includes(name)}
        disabled={visible.length===1 && !hidden.includes(name)}
        onClick={()=>setHidden(hidden.includes(name) ? hidden.filter(n=>n!==name) : [...hidden,name])}>
        <span style={{background:color}}/>{t(name)}
      </button>)}
    </div>
    <div className={s.note}>{t("Select a market to hide or show it. The vertical scale adjusts to the visible markets.")}</div>
    <details>
      <summary>{t("View annual estimates and sources")}</summary>
      <small>{t("Retirement forecast")}</small>
      <h3>{t("Annual panel waste per person")}</h3>
      <div className={s.scroll}>
        <table aria-label={t("Annual retired panel weight in kilograms per person")}>
          <thead><tr><th scope="col">{t("Market")}</th>{years.map(y=><th scope="col" key={y}>{y}</th>)}</tr></thead>
          <tbody>{visible.map(([name])=><tr key={t(name)}><th scope="row">{t(name)}</th>
            {years.map(y=><td key={y}>{pressure[name][y].toFixed(2)}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <div className={s.note}>{t("PV Circonomy’s Our Solution model divides estimated annual retirement mass by projected population (UN World Population Prospects 2022, medium variant). These figures estimate potential demand for processing. Actual collections may differ.")}</div>
    </details>
  </div>;
}
