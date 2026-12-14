"use client";

import { useState, type CSSProperties } from "react";
import s from "./network.module.css";
import overview from "./overview.module.css";

const network = {
  en: {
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
    steps: [
      ["More lines", "Recyclers serve more sites.", "Each new operator recycles panels close to where they retire. The operator handles permits and collection. We supply equipment that installs in a day and fits in 40 m², so a new site can start without building a plant."],
      ["More suppliers", "More operators can sell materials.", "Every operator that buys a line or signs a trial-based PO qualifies for guaranteed offtake. We set minimum quantities and quality requirements for each eligible market, so every new line adds supply that buyers can rely on."],
      ["Larger batches", "We pool material of the same grade.", "A single operator may need months to fill a refiner’s order. Pooling same-grade batches from several sites reaches industrial lot sizes sooner. Layer-by-layer separation concentrates silver about 23× versus shredded material, so each batch carries far more value per tonne."],
      ["Reliable supply", "Buyers can check each batch.", "EasyCycle links test results to every source batch. Buyers compare quality across deliveries and trace any problem to a specific batch, which is what allows them to commit to recurring volume."],
      ["Repeat sales", "Buyers can reorder the same grade.", "A buyer that receives the right grade in the right quantity orders again. Recurring offtake turns recovered material into a repeatable revenue stream, priced on contained silver rather than as mixed scrap."],
      ["Recycler returns", "Better returns can support new lines.", "Payments for qualifying powder and lower disposal costs improve the operator’s return. Better returns bring the next recycler to install a line, and the loop starts again at 01."],
    ],
  },
  "zh-TW": {
    eyebrow: "競爭優勢",
    heading: "每增加一條產線，回收網絡就更強。",
    solutions: [
      ["PV Circulator", "讓營運商在面板退役地就近回收。每個營運商取得當地許可、簽訂收料合約，也為網絡增加一個再生材料來源。"],
      ["Material Upcycling", "讓這些材料進入工業供應鏈。我們合併各據點的同級批次，與製造商一起驗證材料能否符合新產品的規格。"],
      ["EasyCycle", "把檢驗結果連到每個來源批次。即使合併出貨，買家仍能追溯來源、比較每次交貨的品質，進而承諾長期採購。"],
    ],
    conclusion: "競爭者也得逐一取得在地料源、通過買家驗證，並累積讓買家信任的交貨紀錄。",
    link: "了解回收業者的報酬",
    figure: "回收網絡如何成長",
    prompt: "選擇循環中的步驟",
    message: "競爭者可以仿造一台機器，但複製不了一個網絡。",
    steps: [
      ["更多產線", "回收服務涵蓋更多據點。", "每個新營運商都在面板退役地就近回收。許可和收料由營運商負責，我們提供的設備一天就能安裝、占地 40 m²，新據點不需要蓋廠就能開工。"],
      ["更多供應商", "更多營運商能出售再生材料。", "買產線或簽試用採購單的營運商都享有保證去化。我們為每個合格市場訂出最低數量和品質要求，所以每多一條線，就多一份買家信得過的供應。"],
      ["更大批量", "合併同級材料。", "單一營運商可能要幾個月才湊得滿冶煉廠的一張訂單。把多個據點的同級批次合併，就能更快達到工業批量。逐層分離讓銀濃度約為破碎法的 23 倍，每噸材料的價值也高得多。"],
      ["穩定供應", "買家可以逐批查驗。", "EasyCycle 把檢驗結果連到每個來源批次。買家可以比較每次交貨的品質，也能把任何問題追溯到特定批次，所以才敢承諾長期採購量。"],
      ["持續回購", "買家能再次訂購同級材料。", "買家收到等級和數量都對的材料，就會再下單。長期去化讓回收材料變成可重複的營收，而且依含銀量計價，不是以混合廢料計價。"],
      ["回收業者報酬", "更好的報酬支持增設產線。", "合格電池粉的貨款加上較低的處置成本，提高了營運商的報酬。報酬越好，下一個回收業者就越願意裝線，循環再回到 01。"],
    ],
  },
};

export function NetworkEffect() {
  const [active, select] = useState(0);
  const [language, setLanguage] = useState<keyof typeof network>("en");
  const copy = network[language];
  const english = language === "en";
  const alternate = english ? "zh-TW" : "en";

  return <article id="competitive-advantage" lang={language}>
    <div>
      <small className={s.eyebrow}>{copy.eyebrow}
        <button type="button" className={s.language} lang={alternate} aria-controls="competitive-advantage"
          aria-label={english ? "以繁體中文閱讀競爭優勢" : "Read competitive advantage in English"}
          onClick={() => setLanguage(alternate)}>{english ? "繁體中文" : "English"}</button>
      </small>
      <h2>{copy.heading}</h2>
      {copy.solutions.map(([name, description]) =>
        <p key={name}><strong>{name}</strong> {description}</p>
      )}
      <p>{copy.conclusion}</p>
      <p className={overview.callout}><strong>{copy.message}</strong></p>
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
