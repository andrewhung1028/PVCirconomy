import type { ReactNode } from "react";
import s from "./transactions.module.css";

const transfers = [
  ["Solar farm owner", "Recycling fee", "A panel owner pays our California facility to recycle a shipment.", false],
  ["Local recycler", "Equipment purchase", "An operator pays us for a PV Circulator line.", false],
  ["Local recycler", "Cell powder purchase", "We pay the operator for each qualifying batch under agreed terms.", true],
  ["Industrial buyer", "Material sale", "A refiner pays us for a shipment and can place another order.", false],
] as const;

export function Payments() {
  return (
    <div className={s.chart}>
      <h3>Who pays whom?</h3>
      {transfers.map(([party, payment, description, outgoing]) => (
        <div className={s.transfer} key={payment}>
          <div className={s.flow} aria-hidden="true">
            <b>{party}</b>
            <div>{payment}<i className={outgoing ? s.reverse : undefined} /></div>
            <b>PV Circonomy</b>
          </div>
          <div>{description}</div>
        </div>
      ))}
    </div>
  );
}

const margin = [
  ["+", "Material sales", "The price the refiner pays for the shipment."],
  ["−", "Material acquisition", "Payments to recyclers for the qualifying batches."],
  ["−", "Logistics and processing", "Collection, freight and any preparation we pay for."],
  ["−", "Quality assurance", "Sampling and testing costs we cover."],
  ["=", "Gross profit per shipment", "What remains after these direct costs, before overhead."],
];

export function MaterialMargin({children}: {children: ReactNode}) {
  return (
    <div className={s.chart}>
      <h3>One cell powder shipment</h3>
      <div className={s.note}>Illustrative calculation · Actual prices and costs vary by contract.</div>
      <dl className={s.margin}>
        {margin.map(([sign, label, description]) => (
          <div key={label}>
            <dt><span>{sign}</span>{label}</dt>
            <dd>{description}</dd>
          </div>
        ))}
      </dl>
      <details>
        <summary>Compare offtake terms by material</summary>
        {children}
      </details>
    </div>
  );
}
