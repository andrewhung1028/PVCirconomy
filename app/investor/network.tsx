"use client";

import { translate, type OurSolutionLocale } from "../../lib/i18n/narrative";
import { useState, type CSSProperties } from "react";
import s from "./network.module.css";
import overview from "./overview.module.css";

export function NetworkEffect({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const copy = {
    eyebrow: t("Competitive advantage"),
    heading: t("Every installation can strengthen the network."),
    solutions: [
      ["PV Circulator", t("separates the silver-bearing cells before glass can dilute them. In our model, the powder contains about 23 times as much silver per tonne as shredded material.")],
      ["Material Upcycling", t("pools qualifying powder from multiple sites under offtake agreements. We can assemble batches of the same grade even when a single recycler cannot fill an order.")],
      ["EasyCycle", t("links each batch to its source and assay. Buyers can check the silver content across deliveries before placing repeat orders.")],
    ],
    conclusion: t("Other refiners can recover silver. To match this supply, a newcomer would need local agreements, consistent grades and a history of deliveries that buyers can verify."),
    link: t("Explore the recycler’s return"),
    figure: t("How a recycling network can grow"),
    prompt: t("Select a step in the cycle"),
    message: t("A competitor can copy a machine. It cannot copy the network."),
    closing: t("Each line we install adds supply, data and returns that a newcomer would have to rebuild site by site. The network compounds; a single machine does not."),
    steps: [
      [t("More lines"), t("Recyclers serve more sites."), t("Each new operator recycles panels close to where they retire. The operator handles permits and collection. We supply equipment that installs in a day and fits in 40 m², so a new site can start without building a plant.")],
      [t("More suppliers"), t("More operators can sell materials."), t("Every operator that buys a line or signs a trial-based PO qualifies for guaranteed offtake. We set minimum quantities and quality requirements for each eligible market, so every new line adds supply that buyers can rely on.")],
      [t("Larger batches"), t("We pool material of the same grade."), t("A single operator may need months to fill a refiner’s order. Pooling same-grade batches from several sites reaches industrial lot sizes sooner. Layer-by-layer separation concentrates silver about 23× versus shredded material, so each batch carries far more value per tonne.")],
      [t("Reliable supply"), t("Buyers can check each batch."), t("EasyCycle links test results to every source batch. Buyers compare quality across deliveries and trace any problem to a specific batch, which is what allows them to commit to recurring volume.")],
      [t("Repeat sales"), t("Buyers can reorder the same grade."), t("A buyer that receives the right grade in the right quantity orders again. Recurring offtake turns recovered material into a repeatable revenue stream, priced on contained silver rather than as mixed scrap.")],
      [t("Recycler returns"), t("Better returns can support new lines."), t("Payments for qualifying powder and lower disposal costs improve the operator’s return. Better returns bring the next recycler to install a line, and the loop starts again at 01.")],
    ],
  };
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
