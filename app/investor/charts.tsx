import { Impact } from "./impact";
import { BatchHistory, Expansion, Milestones } from "./supply";
import { PanelSupply } from "./panel-supply";
import { Economics } from "./economics";
import { NetworkEffect, OfftakeFlow } from "./material-volumes";
import { PolicyTable, RecyclingCosts, RetirementPressure } from "./opportunity";
import { SolarCycle } from "./cycle";
import { globalMarket, regionalMarkets } from "./market-data";
import { Markets } from "./markets";
import type { ReactNode } from "react";
import s from "./charts.module.css";

const charts = {
  overview: [null, <img src="/images/les-mees-solar-panels.webp" alt="Rows of solar panels at Les Mées" />],
  profile: [null, <Markets world={globalMarket} markets={regionalMarkets} />],
  mission: [null, <SolarCycle />],
  opportunity: ["Projected panel retirements by market", <RetirementPressure />],
  "recycling-costs": ["Modeled recycling costs in China and silver concentration by method", <RecyclingCosts />],
  "regulatory-drivers": [null, <PolicyTable />],
  process: ["Potential uses for the materials in one MW of retired panels", <Impact />],
  easycycle: ["How four stakeholders use EasyCycle recycling records", <BatchHistory />],
  economics: ["Equipment buyer economics per MW of retired panels", <Economics />],
  offtake: ["Offtake terms for three materials and an example of pooling recycled EVA", <OfftakeFlow />],
  deployable: ["How recyclers can relocate PV Circulator today and what we plan for the mobile model", <Expansion />],
  feedstock: ["Illustrative weeks of work from confirmed panel volumes", <PanelSupply />],
  scale: ["How pooled EVA can support larger orders and attract more recyclers", <NetworkEffect />],
  roadmap: ["Operating and planned markets", <>
    <div className={s.map}>
      <img loading="lazy" src="/images/home-footprint.svg" alt="World map" />
      <span>California<br/>Operating</span><span>Australia<br/>Planned 2027</span>
    </div>
    <div className={s.status}>
      <div><b>Japan</b>Market development</div>
      <div><b>Europe</b>Partnerships in progress</div>
      <div><b>Taiwan</b>Hydrogen project planned for late 2027</div>
    </div>
    <div className={s.fine}>The three markets above represent development work and plans. <a href="/solutions/">See deployment status →</a></div>
  </>],
  people: ["From university research to commercial recycling", <Milestones />],
  inquiry: ["Project and partnership inquiries", <div className={s.contact}>
    <div className={s.recap}><b>Work with us.</b>Choose a starting point for your project.</div>
    <a href="/recycling/">Recycle panels in California →</a>
    <a href="/business-case/">Model a recycling business →</a>
    <a href="/support/">Discuss material offtake →</a>
    <a href="/easycycle/">Explore EasyCycle →</a>
  </div>],
} satisfies Record<string,[string | null,ReactNode]>;

export type ChartId = keyof typeof charts;
export function Chart({id}: {id:ChartId}) {
  const [heading,graphic] = charts[id];
  return <figure className={s.figure} aria-label={heading ?? undefined}>{graphic}</figure>;
}
