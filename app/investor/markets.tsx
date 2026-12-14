"use client";

import { translate, type OurSolutionLocale } from "../../lib/i18n/narrative";
import { useState } from "react";
import s from "./markets.module.css";

import type { Market, marketValues } from "./market-data";

function mass(tonnes:number, unit:"Mt"|"kt"|"t") {
  const amount = tonnes / ({Mt:1e6,kt:1e3,t:1}[unit]);
  return amount.toLocaleString("en-US", {maximumSignificantDigits:unit==="Mt" && amount<1 ? 2 : 3, minimumSignificantDigits:unit==="Mt" && amount>=1 && amount<10 ? 3 : 2});
}

const usd = new Intl.NumberFormat("en-US", {
  style:"currency", currency:"USD", notation:"compact", maximumSignificantDigits:3,
});

export function Markets({ locale, world, markets, dates}: ReturnType<typeof marketValues> & { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const [market, select] = useState<Market>(() => markets.find(m=>m.code==="US") ?? world);

  return <div className={s.markets}>
    <div role="group" aria-label={t("Select a solar market")}>
      <div className={s.controls}>{t("{0}Select a market on the map", <button type="button" aria-pressed={market.code===world.code} onClick={()=>select(world)}>{t("World")}</button>)}</div>
      <div className={s.world} onClick={event => {
        if (event.target instanceof Element && !event.target.closest("button")) select(world);
      }} onKeyDown={event => {
        if (event.key === "Escape") select(world);
      }}>
        <img src="/images/home-footprint.svg" alt="" />
        {markets.map(m=><button key={m.code} data-market={m.code} aria-label={t(m.name)} type="button" aria-pressed={market.code === m.code}
          style={{left:m.x+"%",top:m.y+"%"}} onClick={()=>select(m)}><span>{t(m.name)}</span></button>)}
      </div>
    </div>
    <div aria-live="polite" aria-atomic="true">
      <div className={s.summary}>
        <strong>{t(market.name)}</strong>
        <b>{market.gw.toLocaleString("en-US", {maximumFractionDigits:market.estimated ? 1 : 2})} {market.unit}</b>
      </div>
      <div className={s.caption}>{t("Q3 2026 · {0}", market.estimated ? t("Estimated cumulative PV capacity") : t("Cumulative installed PV"))}</div>
      <table aria-label={t("Estimated material content for {0}", t(market.name))}>
        <thead><tr><th scope="col">{t("Material")}</th><th scope="col">{t("By weight")}</th><th scope="col">{t("Est. mass")}</th><th scope="col">{t("Value (USD)")}</th></tr></thead>
        <tbody>{market.rows.map(({label,percent,unit,value,tonnes})=>
          <tr key={t(label)}><th scope="row">{t(label)}</th>
            <td><i aria-hidden="true"><span style={{width:percent+"%"}}/></i>{percent}%</td>
            <td>{mass(tonnes,unit)} {unit}</td>
            <td>{usd.format(value)}</td>
          </tr>)}</tbody>
        <tfoot><tr><th scope="row" colSpan={3}>{t("Estimated gross material value")}</th><td>{usd.format(market.total)}</td></tr></tfoot>
      </table>
    </div>
    <div className={s.note}>{t("{0} per reference panel. We value the full estimated mass of each material in installed panels at its benchmark price, before recovery losses and costs. This estimate does not forecast revenue.", <b>{t("300 W = 20 kg")}</b>)}</div>
    <details>
      <summary>{t("Sources and assumptions")}</summary>
      <small>{t("Installed solar capacity")}</small>
      <h3>{t("How we estimate material value")}</h3>
      <div>{t("PV Circonomy estimates capacity as of September 30, 2026 for all markets except the United States and Australia. We added nine months of installations at the 2025 monthly average to each year-end total. The {0} gives the 2025 totals and additions.", <a href="https://iea-pvps.org/snapshot-reports/snapshot-2026/">{t("IEA PVPS Snapshot 2026")}</a>)}</div>
      <div>{t("World · 2,973 GW + 75% of 698 GW")}</div>
      <div>{t("European Union · 406 GW + 75% of 65.7 GW")}</div>
      <div>{t("China · 1,463.5 GW + 75% of 415 GW (IEA PVPS upper estimate)")}</div>
      <div>{t("India · 180.5 GW + 75% of 55.9 GW")}</div>
      <div>{t("Japan · 102.7 GW + 75% of 5.7 GW")}</div>
      <div>{t("Turkey · 26 GW + 75% of 4.7 GW")}</div>
      <div>{t("Brazil · 66 GW + 75% of 13.8 GW")}</div>
      <div>{t("United States · Q3 2026 · SEIA / Wood Mackenzie")}</div>
      <div>{t("Australia · September 2026 · {0}", <a href="https://pv-map.apvi.org.au/analyses">{t("APVI / Clean Energy Regulator")}</a>)}</div>
      <div>{t("Metal values use the last available USD quotes of the previous month ({0}). Glass uses the USGS U.S. cement benchmark. EVA has no assigned resale value. Totals use unrounded amounts. B = billion · M = million.", dates)}</div>
      <div>{t("World includes all markets. Each GW represents about 66,667 metric tons of modules. Material mass equals module mass times the weight share shown above. Actual composition varies by technology and year. Mt = million metric tons · kt = thousand metric tons · t = metric tons.")}</div>
    </details>
  </div>;
}

export function MarketViews({ locale, fleet, retirements }: { fleet: React.ReactNode; retirements: React.ReactNode } & { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const [forecast, setForecast] = useState(false);
  return (
    <div className={s.views}>
      <div className={s.switcher} role="group" aria-label={t("Market opportunity")}>
        <button type="button" aria-pressed={!forecast} onClick={() => setForecast(false)}>{t("Installed material value")}</button>
        <button type="button" aria-pressed={forecast} onClick={() => setForecast(true)}>{t("Projected retirements")}</button>
      </div>
      <div hidden={forecast}>{fleet}</div>
      <div hidden={!forecast}>{retirements}</div>
    </div>
  );
}
