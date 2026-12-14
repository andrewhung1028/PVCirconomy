"use client";

import { useState } from "react";
import s from "./network.module.css";

const stages = [
  ["More lines", "Each new operator can recycle panels close to where they retire. The operator arranges permits and collection, while we supply the equipment."],
  ["More suppliers", "Operators can agree to supply recovered materials. We set minimum quantities and quality requirements for each eligible market."],
  ["Larger batches", "A single operator may need months to fulfill a refiner’s request. Combining batches of the same grade can provide enough material for industrial processing sooner."],
  ["Reliable supply", "EasyCycle links test results to each source batch. A buyer can compare quality across deliveries and trace a problem back to a specific batch."],
  ["Repeat sales", "A buyer that receives material of the right grade and quantity can order again. A positive margin depends on selling prices and direct costs."],
  ["Recycler returns", "Payments for qualifying powder and lower disposal costs can improve the operator’s return. Better returns can encourage other recyclers to install a line."],
];

export function NetworkEffect() {
  const [active, select] = useState(0);
  return <article id="competitive-advantage">
    <div>
      <small>Competitive advantage</small>
      <h2>Every installation can strengthen the network.</h2>
      <p>The equipment separates materials by grade. Offtake agreements let us pool supplies from different operators. EasyCycle preserves each batch’s history when we combine shipments.</p>
      <p>Building the same network would require local operators, collection agreements and materials that meet buyers’ specifications across multiple sites.</p>
      <a href="#economics">Explore the recycler’s return ↓</a>
    </div>
    <div>
      <figure className={s.network} aria-label="How a recycling network can grow">
        <div className={s.ring} role="group" aria-label="Select a step in the cycle">
          <svg viewBox="0 0 280 280" aria-hidden="true">
            {stages.map(([name], i) =>
              <g key={name} transform={`rotate(${60 * i} 140 140)`}>
                <path d="M 140 20 A 120 120 0 0 1 243.92 80" stroke="currentColor" strokeWidth="1.5" fill="none" />
                <path d="M 193 29 L 204 37 L 191 37" fill="currentColor" />
              </g>
            )}
          </svg>
          <img loading="lazy" src="/images/pv-infinity.svg" alt="" />
          {stages.map(([name], i) =>
            <button type="button" key={name} aria-pressed={active === i} aria-controls="network-detail"
              onClick={() => select(i)}>
              <span>0{i+1}</span><b>{name}</b>
            </button>
          )}
        </div>
        <figcaption id="network-detail" aria-live="polite" aria-atomic="true">
          <strong>{stages[active][0]}</strong>{stages[active][1]}
        </figcaption>
      </figure>
    </div>
  </article>;
}
