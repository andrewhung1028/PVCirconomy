"use client";

import { useState, type CSSProperties } from "react";
import s from "./network.module.css";
import overview from "./overview.module.css";

const copy = {
  eyebrow: "Competitive advantage",
  heading: "Every installation can strengthen the network.",
  solutions: [
    ["PV Circulator", "lets operators recycle panels close to where they retire. Each operator brings local permits, collection agreements and a new source of recovered material."],
    ["Material Upcycling", "connects that supply to industrial buyers. We pool batches of the same grade and work with manufacturers to qualify the material for new products."],
    ["EasyCycle", "links each batch to its source and test results, even when we combine shipments. Buyers can compare deliveries before committing to repeat orders."],
  ],
  conclusion: "To replicate the network, a competitor would need local supply agreements, buyer approvals and a track record of reliable deliveries.",
  link: "Explore the recycler’s return",
  figure: "How a recycling network can grow",
  prompt: "Select a step in the cycle",
  message: "A competitor can copy a machine. It cannot copy the network.",
  closing: "Each line we install adds supply, data and returns that a newcomer would have to rebuild site by site. The network compounds; a single machine does not.",
  steps: [
    ["More lines", "Recyclers serve more sites.", "Each new operator recycles panels close to where they retire. The operator handles permits and collection. We supply equipment that installs in a day and fits in 40 m², so a new site can start without building a plant."],
    ["More suppliers", "More operators can sell materials.", "Every operator that buys a line or signs a trial-based PO qualifies for guaranteed offtake. We set minimum quantities and quality requirements for each eligible market, so every new line adds supply that buyers can rely on."],
    ["Larger batches", "We pool material of the same grade.", "A single operator may need months to fill a refiner’s order. Pooling same-grade batches from several sites reaches industrial lot sizes sooner. Layer-by-layer separation concentrates silver about 23× versus shredded material, so each batch carries far more value per tonne."],
    ["Reliable supply", "Buyers can check each batch.", "EasyCycle links test results to every source batch. Buyers compare quality across deliveries and trace any problem to a specific batch, which is what allows them to commit to recurring volume."],
    ["Repeat sales", "Buyers can reorder the same grade.", "A buyer that receives the right grade in the right quantity orders again. Recurring offtake turns recovered material into a repeatable revenue stream, priced on contained silver rather than as mixed scrap."],
    ["Recycler returns", "Better returns can support new lines.", "Payments for qualifying powder and lower disposal costs improve the operator’s return. Better returns bring the next recycler to install a line, and the loop starts again at 01."],
  ],
};

export function NetworkEffect() {
  const [active, select] = useState(0);

  return <article id="competitive-advantage">
    <div>
      <small>{copy.eyebrow}</small>
      <h2>{copy.heading}</h2>
      {copy.solutions.map(([name, description]) =>
        <p key={name}><strong>{name}</strong> {description}</p>
      )}
      <p>{copy.conclusion}</p>
      <p className={overview.callout}>
        <strong>{copy.message}</strong>
        <strong>{copy.closing}</strong>
      </p>
      <a href="#economics">{copy.link} ↓</a>
    </div>
    <div>
      <figure className={s.network} aria-label={copy.figure}>
        <div className={s.ring} role="group" aria-label={copy.prompt}>
          <img src="/images/pv-infinity.svg" loading="lazy" alt="" />
          {copy.steps.map(([name, caption], i) =>
            <button type="button" key={i} aria-pressed={active === i} aria-controls="network-detail"
              style={{ "--angle": `${60 * i}deg` } as CSSProperties} onClick={() => select(i)}>
              <span className={s.number}>0{i+1}</span>
              <span className={s.label}><b>{name}</b><span>{caption}</span></span>
            </button>
          )}
        </div>
        <figcaption id="network-detail" aria-live="polite" aria-atomic="true">
          <strong>0{active + 1} {copy.steps[active][0]}</strong>{copy.steps[active][2]}
        </figcaption>
      </figure>
    </div>
  </article>;
}
