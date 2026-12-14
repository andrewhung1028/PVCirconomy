"use client";

import { useState, type ReactNode } from "react";
import s from "./transactions.module.css";
import layout from "./overview.module.css";

function Tabs({ id, label, options, current, select }: {
  id: string; label: string; options: readonly string[]; current: number; select: (index: number) => void;
}) {
  return <div className={s.tabs} role="tablist" aria-label={label}>
    {options.map((name, index) =>
      <button key={name} type="button" role="tab" id={id + "-tab-" + index}
        aria-controls={id + "-panel-" + index} aria-selected={current === index}
        tabIndex={current === index ? 0 : -1} onClick={() => select(index)}
        onKeyDown={event => {
          const next = {
            ArrowLeft: (index + options.length - 1) % options.length,
            ArrowRight: (index + 1) % options.length,
            Home: 0, End: options.length - 1,
          }[event.key];
          if (next === undefined) return;
          event.preventDefault();
          select(next);
          document.getElementById(id + "-tab-" + next)?.focus();
        }}>{name}</button>
    )}
  </div>;
}

const activities = [
  {
    name: "Material sales",
    copy: "We pay recyclers for cell powder that meets the agreed grade and quantity. We can combine batches from several sites to fulfill a refiner’s request. Manufacturers can also buy refined recycled materials from us for use in their products.",
  },
  {
    name: "Equipment",
    copy: "An operator buys a PV Circulator line from us, arranges local permits and collects retired panels. Each installation gives us a potential new supplier of recovered materials.",
  },
  {
    name: "Recycling",
    copy: "At our own facility in Menifee, panel owners pay us to recycle their panels. We can also sell the recovered materials. Independent operators collect the processing fees at their own sites.",
  },
];

const transfers = [
  ["Panel owner", "Recycling fee in California", "An owner pays us to process retired panels.", 2],
  ["Local recycler", "Equipment purchase", "An operator pays us for a PV Circulator line.", 1],
  ["Local recycler", "Cell powder purchase", "We pay the operator for qualifying batches.", 0],
  ["Refiner", "Cell powder sale", "A refiner pays us for the combined shipment of cell powder.", 0],
  ["Manufacturer", "Refined material sale", "A manufacturer pays us for PCR EVA, other recycled plastics, silicon or silver.", 0],
] as const;

export function BusinessModel() {
  const [active, select] = useState(0);
  return <article id="profile">
    <div>
      <small>Business model</small>
      <h2>Who pays us after a line is sold?</h2>
      <p>The recycler collects local processing fees. Our next opportunity comes when a buyer needs more material than one recycler can supply.</p>
      <Tabs id="activity" label="Business activity" options={activities.map(a => a.name)} current={active} select={select} />
      {activities.map(({name, copy}, index) =>
        <p key={name} role="tabpanel" id={"activity-panel-" + index} aria-labelledby={"activity-tab-" + index}
          hidden={active !== index} tabIndex={0}>{copy}</p>
      )}
    </div>
    <div>
      <figure className={s.chart} aria-label="Payments to and from PV Circonomy">
        <h3>Who pays whom?</h3>
        {transfers.map(([party, payment, description, activity]) =>
          <div className={s.transfer} key={payment} data-active={activity === active}>
            <div className={s.flow} aria-hidden="true">
              <b>{party}</b>
              <div>{payment}<i className={payment === "Cell powder purchase" ? s.reverse : undefined} /></div>
              <b>PV Circonomy</b>
            </div>
            <div>{description}</div>
          </div>
        )}
        <p className={s.note}>Offtake agreements set the terms for buying materials from recyclers. Refiners and manufacturers place separate orders.</p>
      </figure>
    </div>
  </article>;
}

const units = [
  {
    name: "Per shipment",
    heading: "What can we earn on each shipment?",
    rows: [
      ["+", "Material sales", "The price the refiner pays for the shipment."],
      ["−", "Material acquisition", "Payments to recyclers for qualifying batches."],
      ["−", "Logistics and processing", "Freight and preparation costs we cover."],
      ["−", "Quality assurance", "Sampling and testing costs we cover."],
      ["=", "Gross profit per shipment", "What remains before overhead."],
    ],
    copy: "A refiner values cell powder based on its silver content. EasyCycle links silver test results to each batch so the buyer can verify the grade of a combined shipment.",
    takeaway: "A sale generates gross profit when the refiner’s payment covers the powder and all direct costs. If we pay the operators before the refiner pays us, we need working capital to cover the gap.",
  },
  {
    name: "Per line per year",
    heading: "What can one line contribute in a year?",
    rows: [
      ["", "Annual volume sold", "Metric tons of cell powder sold from this line."],
      ["×", "Gross profit per ton", "Average margin in dollars per ton sold, weighted by volume."],
      ["=", "Annual cell powder gross profit", "This line’s share, excluding equipment sales and recycling fees."],
    ],
    copy: "For a shipment that combines several operators’ batches, we count only the powder supplied by this line. Its contribution depends on the volume buyers accept and the margin on each sale.",
    takeaway: "Repeat orders can turn an equipment sale into years of material sales. Actual volume depends on the panels received, powder quality and buyer demand.",
  },
];

export function CompanyEconomics({ children, materials }: { children: ReactNode; materials: ReactNode }) {
  const [active, select] = useState(0);
  const unit = units[active];
  return <article id="offtake">
    <div>
      <small>PV Circonomy economics</small>
      <h2>{unit.heading}</h2>
      <p>{unit.copy}</p>
      <p>{unit.takeaway}</p>
      {children}
      <div className={layout.actions}>
        <a className={layout.action} href="#inquiry">Request investor materials ↓</a>
        <a href="#scale">Expansion plan ↓</a>
      </div>
    </div>
    <div>
      <figure className={s.chart} aria-label="Illustrative cell powder economics">
        <img src="/images/materials/cell-powder-detail.webp" loading="lazy" alt="Recovered cell powder" />
        <Tabs id="unit" label="Cell powder economics" options={units.map(u => u.name)} current={active} select={select} />
        {units.map(({name, rows}, index) =>
          <div key={name} role="tabpanel" id={"unit-panel-" + index} aria-labelledby={"unit-tab-" + index}
            hidden={active !== index} tabIndex={0}>
            <dl className={s.margin}>
              {rows.map(([sign, label, description]) =>
                <div key={label}><dt><span>{sign}</span>{label}</dt><dd>{description}</dd></div>
              )}
            </dl>
          </div>
        )}
        <div className={s.note}>Illustrative calculation. Prices and costs depend on contract terms. The refined silver value in the <a href="#economics">equipment buyer’s example</a> differs from the price a refiner pays for powder.</div>
        <details>
          <summary>Compare offtake terms by material</summary>
          {materials}
        </details>
      </figure>
    </div>
  </article>;
}
