"use client";

import { useState, type CSSProperties } from "react";
import s from "./network.module.css";

const stages = [
  ["More lines", "Recyclers serve more sites.", "Each new operator can recycle panels close to where they retire. The operator arranges permits and collection, while we supply the equipment."],
  ["More suppliers", "More operators can sell materials.", "Operators can agree to supply recovered materials. We set minimum quantities and quality requirements for each eligible market."],
  ["Larger batches", "We pool material of the same grade.", "A single operator may need months to fulfill a refiner’s request. Combining batches of the same grade can provide enough material for industrial processing sooner."],
  ["Reliable supply", "Buyers can check each batch.", "EasyCycle links test results to each source batch. A buyer can compare quality across deliveries and trace a problem back to a specific batch."],
  ["Repeat sales", "Buyers can reorder the same grade.", "A buyer that receives material of the right grade and quantity can order again. A positive margin depends on selling prices and direct costs."],
  ["Recycler returns", "Better returns can support new lines.", "Payments for qualifying powder and lower disposal costs can improve the operator’s return. Better returns can encourage other recyclers to install a line."],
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
          <img src="/images/pv-infinity.svg" loading="lazy" alt="" />
          {stages.map(([name, caption], i) =>
            <button type="button" key={name} aria-pressed={active === i} aria-controls="network-detail"
              style={{ "--angle": `${60 * i}deg` } as CSSProperties} onClick={() => select(i)}>
              <svg viewBox="-24 -24 48 48" aria-hidden="true">
                <path d="M-81.7 .2 A150 150 0 0 1 61 -11 L64.9 18 41.5 32.8 A102 102 0 0 0 -55.6 40.5 L-55.2 12.8 Z" />
              </svg>
              <span className={s.number}>0{i+1}</span>
              <span className={s.label}><b>{name}</b><span>{caption}</span></span>
            </button>
          )}
        </div>
        <figcaption id="network-detail" aria-live="polite" aria-atomic="true">
          <strong>{stages[active][0]}</strong>{stages[active][2]}
        </figcaption>
      </figure>
    </div>
  </article>;
}
