import { Payments, MaterialMargin } from "./transactions";
import { Impact } from "./impact";
import { BatchHistory, Expansion } from "./supply";
import { OwnerBenefits } from "./panel-supply";
import { Economics } from "./economics";
import { NetworkEffect, OfftakeMaterials } from "./material-volumes";
import { PolicyTable, RecyclingCosts, RetirementPressure } from "./opportunity";
import { SolarCycle } from "./cycle";
import { globalMarket, regionalMarkets } from "./market-data";
import { Markets, MarketViews } from "./markets";
import type { ReactNode } from "react";
import s from "./charts.module.css";

// Pin positions use the 820 × 410 world map shared with the home page.
type ExpansionProject = {
  state?: string;
  x: number;
  y: number;
  above: boolean;
  deployed: boolean;
  status: string;
  detail: string;
};

const expansionMarkets: { market: string; projects: ExpansionProject[] }[] = [
  {
    market: "United States",
    projects: [
      {
        state: "California", x: 161, y: 147, above: true, deployed: true,
        status: "Operating",
        detail: "We recycle panels commercially in Menifee under a state permit.",
      },
      {
        state: "Texas", x: 197, y: 152, above: false, deployed: false,
        status: "Equipment order received",
        detail: "We plan to ship in Q2 2027.",
      },
    ],
  },
  {
    market: "Europe",
    projects: [{
      x: 440, y: 105, above: true, deployed: false,
      status: "Partnerships in progress",
      detail: "A Southern European developer is evaluating a local plant and regional distribution.",
    }],
  },
  {
    market: "Australia",
    projects: [{
      x: 703, y: 300, above: false, deployed: false,
      status: "Government-supported launch planned for 2027",
      detail: "The proposed joint venture would build and sell PV Circulator locally and connect recyclers with processors and buyers of recovered materials.",
    }],
  },
  {
    market: "Japan",
    projects: [{
      x: 700, y: 141, above: true, deployed: false,
      status: "Market development",
      detail: "An exclusive agent is building a local service network.",
    }],
  },
  {
    market: "Taiwan",
    projects: [{
      x: 675, y: 173, above: false, deployed: true,
      status: "Operating",
      detail: "PV Circulator is in operation. A separate government build-operate-transfer (BOT) project in Miaoli’s hydrogen zone is scheduled to start producing hydrogen from recovered silicon in late 2027.",
    }],
  },
];

function MarketMap() {
  return <div className={s.footprint}>
    <div className={s.map} aria-hidden="true">
      <img loading="lazy" src="/images/home-footprint.svg" alt="" />
      {expansionMarkets.map(({market, projects}) => projects.map(({state, x, y, above, deployed}) =>
        <span key={state ?? market} data-state={state} data-above={above} data-deployed={deployed}
          style={{left: x / 820 * 100 + "%", top: y / 410 * 100 + "%"}}>{state ?? market}</span>
      ))}
    </div>
    <div className={s.legend}>
      <span data-deployed="true">Deployed</span>
      <span data-deployed="false">Planned</span>
    </div>
    <dl className={s.status}>
      {expansionMarkets.map(({market, projects}) =>
        <div key={market}>
          <dt><b>{market}</b></dt>
          {projects.map(({state, status, detail, deployed}) =>
            <dd key={state ?? market} data-deployed={deployed}>
              <b>{state && state + " · "}{status}.</b> {detail}
            </dd>
          )}
        </div>
      )}
    </dl>
    <div className={s.fine}><a href="/solutions/#scale">See deployment status →</a></div>
  </div>;
}

const charts = {
  overview: [null, <img src="/images/les-mees-solar-panels.webp" alt="Rows of solar panels at Les Mées" />],
  profile: ["Payments to and from PV Circonomy", <Payments />],
  mission: [null, <SolarCycle />],
  opportunity: ["Installed material value and projected panel retirements by market",
    <MarketViews fleet={<Markets world={globalMarket} markets={regionalMarkets} />} retirements={<RetirementPressure />} />],
  "recycling-costs": ["Modeled recycling costs in China and silver concentration by method", <RecyclingCosts />],
  "regulatory-drivers": [null, <PolicyTable />],
  process: ["Potential uses for the materials in one MW of retired panels", <Impact />],
  easycycle: ["How four stakeholders use EasyCycle recycling records", <BatchHistory />],
  economics: ["Equipment buyer economics per MW of retired panels", <Economics />],
  offtake: ["Illustrative gross profit on a cell powder shipment", <MaterialMargin><OfftakeMaterials /></MaterialMargin>],
  deployable: ["How recyclers can relocate PV Circulator today and what we plan for the mobile model", <Expansion />],
  feedstock: ["Potential benefits for an owner retiring 1 MW of solar panels", <OwnerBenefits />],
  scale: ["How a growing PV Circulator network can raise recycler margins and lower fees for owners", <NetworkEffect />],
  roadmap: ["Operations and expansion by market", <MarketMap />],
  inquiry: ["Project and partnership inquiries", <div className={s.contact}>
    <div className={s.recap}><b>Work with us.</b>Choose a starting point for your project.</div>
    <a href="/recycling/">Recycle panels in California →</a>
    <a href="/business-case/">Model a recycling business →</a>
    <a href="/solutions/inquiry/?topic=offtake">Discuss material offtake →</a>
    <a href="/easycycle/">Explore EasyCycle →</a>
  </div>],
} satisfies Record<string,[string | null,ReactNode]>;

export type ChartId = keyof typeof charts;
export function Chart({id}: {id:ChartId}) {
  const [heading,graphic] = charts[id];
  return <figure className={s.figure} aria-label={heading ?? undefined}>{graphic}</figure>;
}
