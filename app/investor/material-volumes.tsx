import { AnnualMaterialValue } from "./economics";
import s from "./charts.module.css";

// Terms match the public PV Circulator equipment offer in pv-business-model.tsx.
const offtakeMaterials = [
  { name: "EVA", image: "eva", terms: "No disposal cost" },
  { name: "Backsheets", image: "backsheet", terms: "No disposal cost" },
  { name: "Cell powder", image: "cells", terms: "Paid" },
  { name: "Glass", image: "glass", terms: "U.S. only" },
];

export function OfftakeMaterials() {
  return <div id="aggregation" className={s.volumes}>
    <div className={s.offerTitle}>Recyclers save on disposal and earn from cell powder.</div>
    <div>In supported markets, PV Circulator customers can arrange offtake for batches that meet agreed specifications and minimum quantities.</div>
    <div className={s.samples}>
      {offtakeMaterials.map(({ name, image, terms }) =>
        <div key={name}>
          <span className={s.samplePhoto}>
            <img className={image === "cells" ? s.powder : undefined}
              loading="lazy" src={`/images/pvc-material-${image}.webp`} alt="" />
          </span>
          <b>{name}</b>
          {terms}
        </div>
      )}
    </div>
  </div>;
}

export function NetworkEffect() {
  return <div className={s.volumes}>
    <div className={s.spiral}>
      <img src="/images/pv-network-growth.svg" alt="" loading="lazy" />
      <ol>
        <li><b>More lines</b>Local recyclers reach more sites.</li>
        <li><b>Better service</b>Owners get more pickup options.</li>
        <li><b>More panels</b>More owners choose local recycling.</li>
        <li><b>Lower costs</b>Fixed costs spread over more panels.</li>
        <li><b>Higher margins</b>Recyclers can earn more per panel.</li>
        <li><b>Lower fees</b>More projects support the next line.</li>
      </ol>
    </div>
    <AnnualMaterialValue />
  </div>;
}
