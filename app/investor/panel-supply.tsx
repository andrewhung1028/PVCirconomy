"use client";

import { useState } from "react";
import s from "./panel-supply.module.css";

const annualTargetMW = 100;
const weeksPerYear = 52;
const panelsPerMW = 1_000_000 / 300;

export function PanelSupply() {
  const [confirmed, setConfirmed] = useState(50);
  const weeks = weeksPerYear * confirmed / annualTargetMW;
  const remaining = annualTargetMW - confirmed;

  return <div className={s.plan}>
    <div className={s.caption}>Illustrative feedstock plan · One line · 100 MW annual target</div>
    <div className={s.result} aria-live="polite" aria-atomic="true">
      <strong>{weeks} weeks</strong>
      <div>of work from confirmed projects at the target pace</div>
    </div>
    <div className={s.weeks} aria-hidden="true">
      {Array.from({length:weeksPerYear}, (_, index) =>
        <span key={index} className={index < weeks ? s.covered : undefined} />
      )}
    </div>
    <div className={s.legend}>
      <span>{confirmed} MW confirmed</span>
      <span>{remaining} MW still needed</span>
    </div>
    <fieldset>
      <legend>Try a different confirmed panel volume</legend>
      <div className={s.choices}>
        {[25, 50, 75, 100].map(mw =>
          <button key={mw} type="button" aria-pressed={confirmed === mw} onClick={() => setConfirmed(mw)}>{mw} MW</button>
        )}
      </div>
    </fieldset>
    <div className={s.gap}>{remaining > 0
      ? <>The recycler would need about <b>{Math.round(remaining * panelsPerMW).toLocaleString("en-US")} more panels</b> to reach the annual target.</>
      : <>The full year’s volume is covered. The recycler can start lining up projects for next year.</>}
    </div>
    <div className={s.note}>Each block represents about 6,410 panels at 300 W each. This example counts only batches with agreed quantities and dates. It excludes outstanding quotes and does not represent actual orders.</div>
  </div>;
}
