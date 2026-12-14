"use client";

import { translate, type OurSolutionLocale } from "../../lib/i18n/narrative";
import { useState, type ReactNode } from "react";
import s from "./transactions.module.css";
import layout from "./overview.module.css";

function Tabs({ locale, id, label, options, current, select }: {
  id: string; label: string; options: readonly string[]; current: number; select: (index: number) => void;
} & { locale: OurSolutionLocale }) {
  const t = translate(locale);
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

export function BusinessModel({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const transfers = [
    [t("Panel owner"), t("Recycling fee in California"), t("An owner pays us to process retired panels."), 2],
    [t("Local recycler"), t("Equipment purchase"), t("An operator pays us for a PV Circulator line."), 1],
    [t("Local recycler"), t("Cell powder purchase"), t("We pay the operator for qualifying batches."), 0],
    [t("Refiner"), t("Cell powder sale"), t("A refiner pays us for the combined shipment of cell powder."), 0],
    [t("Manufacturer"), t("Refined material sale"), t("A manufacturer pays us for PCR EVA, other recycled plastics, silicon or silver."), 0],
  ] as const;
  const activities = [
    {
      name: t("Material sales"),
      copy: t("We pay recyclers for cell powder that meets the agreed grade and quantity. We can combine batches from several sites to fulfill a refiner’s request. Manufacturers can also buy refined recycled materials from us for use in their products."),
    },
    {
      name: t("Equipment"),
      copy: t("An operator buys a PV Circulator line from us, arranges local permits and collects retired panels. Each installation gives us a potential new supplier of recovered materials."),
    },
    {
      name: t("Recycling"),
      copy: t("At our own facility in Menifee, panel owners pay us to recycle their panels. We can also sell the recovered materials. Independent operators collect the processing fees at their own sites."),
    },
  ];
  const [active, select] = useState(0);
  return <article id="profile">
    <div>
      <small>{t("Business model")}</small>
      <h2>{t("Who pays us after a line is sold?")}</h2>
      <p>{t("The recycler collects local processing fees. Our next opportunity comes when a buyer needs more material than one recycler can supply.")}</p>
      <Tabs locale={locale} id="activity" label={t("Business activity")} options={activities.map(a => a.name)} current={active} select={select} />
      {activities.map(({name, copy}, index) =>
        <p key={name} role="tabpanel" id={"activity-panel-" + index} aria-labelledby={"activity-tab-" + index}
          hidden={active !== index} tabIndex={0}>{copy}</p>
      )}
    </div>
    <div>
      <figure className={s.chart} aria-label={t("Payments to and from PV Circonomy")}>
        <h3>{t("Who pays whom?")}</h3>
        {transfers.map(([party, payment, description, activity]) =>
          <div className={s.transfer} key={payment} data-active={activity === active}>
            <div className={s.flow} aria-hidden="true">
              <b>{party}</b>
              <div>{payment}<i className={payment === t("Cell powder purchase") ? s.reverse : undefined} /></div>
              <b>PV Circonomy</b>
            </div>
            <div>{description}</div>
          </div>
        )}
        <p className={s.note}>{t("Offtake agreements set the terms for buying materials from recyclers. Refiners and manufacturers place separate orders.")}</p>
      </figure>
    </div>
  </article>;
}

export function CompanyEconomics({ locale, children, materials }: { children: ReactNode; materials: ReactNode } & { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const units = [
    {
      name: t("Per shipment"),
      heading: t("What can we earn on each shipment?"),
      rows: [
        ["+", t("Material sales"), t("The price the refiner pays for the shipment.")],
        ["−", t("Material acquisition"), t("Payments to recyclers for qualifying batches.")],
        ["−", t("Logistics and processing"), t("Freight and preparation costs we cover.")],
        ["−", t("Quality assurance"), t("Sampling and testing costs we cover.")],
        ["=", t("Gross profit per shipment"), t("What remains before overhead.")],
      ],
      copy: t("A refiner values cell powder based on its silver content. EasyCycle links silver test results to each batch so the buyer can verify the grade of a combined shipment."),
      takeaway: t("A sale generates gross profit when the refiner’s payment covers the powder and all direct costs. If we pay the operators before the refiner pays us, we need working capital to cover the gap."),
    },
    {
      name: t("Per line per year"),
      heading: t("What can one line contribute in a year?"),
      rows: [
        ["", t("Annual volume sold"), t("Metric tons of cell powder sold from this line.")],
        ["×", t("Gross profit per ton"), t("Average margin in dollars per ton sold, weighted by volume.")],
        ["=", t("Annual cell powder gross profit"), t("This line’s share, excluding equipment sales and recycling fees.")],
      ],
      copy: t("For a shipment that combines several operators’ batches, we count only the powder supplied by this line. Its contribution depends on the volume buyers accept and the margin on each sale."),
      takeaway: t("Repeat orders can turn an equipment sale into years of material sales. Actual volume depends on the panels received, powder quality and buyer demand."),
    },
  ];
  const [active, select] = useState(0);
  const unit = units[active];
  return <article id="offtake">
    <div>
      <small>{t("PV Circonomy economics")}</small>
      <h2>{unit.heading}</h2>
      <p>{unit.copy}</p>
      <p>{unit.takeaway}</p>
      {children}
      <div className={layout.actions}>
        <a className={layout.action} href="#inquiry">{t("Request investor materials ↓")}</a>
        <a href="#scale">{t("Expansion plan ↓")}</a>
      </div>
    </div>
    <div>
      <figure className={s.chart} aria-label={t("Illustrative cell powder economics")}>
        <img src="/images/materials/cell-powder-detail.webp" loading="lazy" alt={t("Recovered cell powder")} />
        <Tabs locale={locale} id="unit" label={t("Cell powder economics")} options={units.map(u => u.name)} current={active} select={select} />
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
        <div className={s.note}>{t("Illustrative calculation. Prices and costs depend on contract terms. The refined silver value in the {0} differs from the price a refiner pays for powder.", <a href="#economics">{t("equipment buyer’s example")}</a>)}</div>
        <details>
          <summary>{t("Compare offtake terms by material")}</summary>
          {materials}
        </details>
      </figure>
    </div>
  </article>;
}
