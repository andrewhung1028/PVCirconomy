import s from "../investor/charts.module.css";

// Terms match the public PV Circulator equipment offer in pv-business-model.tsx.
const offtakeMaterials = [
  { name: "EVA", image: "eva", terms: "No disposal cost" },
  { name: "Backsheets", image: "backsheet", terms: "No disposal cost" },
  { name: "Cell powder", image: "cells", terms: "Paid" },
  { name: "Glass", image: "glass", terms: "U.S. only" },
];

export function OfftakeMaterials({ eyebrow }: { eyebrow?: string }) {
  const Title = eyebrow ? "h3" : "div";
  return <div id="aggregation" className={s.volumes}>
    {eyebrow && <small>{eyebrow}</small>}
    <Title className={s.offerTitle}>Recyclers save on disposal and earn from cell powder.</Title>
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

export function NetworkGrowth({ children }: { children: React.ReactNode }) {
  return <div className={s.volumes}>
    <div className={s.spiral}>
      <img src="/images/pv-network-growth.svg" alt="" loading="lazy" />
      <ol>{children}</ol>
    </div>
  </div>;
}
