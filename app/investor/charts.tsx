import { Impact } from "./impact";
import { BatchHistory, Expansion } from "./supply";
import { OwnerBenefits } from "./panel-supply";
import { Economics, TenLineValue } from "./economics";
import { PolicyTable, RecyclingCosts, RetirementPressure } from "./opportunity";
import { SolarCycle } from "./cycle";
import { globalMarket, regionalMarkets } from "./market-data";
import { Markets, MarketViews } from "./markets";
import type { ReactNode } from "react";
import s from "./charts.module.css";

// Pin positions use the 820 × 410 world map shared with the home page.
type ExpansionProject = {
  state?: string;
  // A project can have a deployment status without a separate equipment pin.
  deployed?: boolean;
  pin?: { x: number; y: number; above: boolean };
  status: string;
  detail: string;
};

const expansionMarkets: { market: string; projects: ExpansionProject[] }[] = [
  {
    market: "United States",
    projects: [
      {
        state: "California", pin: { x: 161, y: 147, above: true },
        deployed: true,
        status: "Operating",
        detail: "We recycle panels commercially in Menifee under a state permit.",
      },
      {
        state: "Texas", pin: { x: 197, y: 152, above: false },
        deployed: false,
        status: "Equipment order received",
        detail: "We plan to ship in Q2 2027.",
      },
    ],
  },
  {
    market: "Europe",
    projects: [{
      pin: { x: 440, y: 105, above: true },
      deployed: false,
      status: "Partnerships in progress",
      detail: "A Southern European developer is evaluating a local plant and regional distribution.",
    }],
  },
  {
    market: "Australia",
    projects: [
      {
        pin: { x: 703, y: 300, above: false },
        deployed: false,
        status: "QUAD",
        detail: "In 2027, we plan to deploy PV Circulator in Australia to build local solar panel recycling capacity.",
      },
      {
        status: "CRC-P Round 17",
        detail: "RMIT University and Rio Tinto are among the eight partners developing aluminium-silicon alloys. The Australian Government awarded A$3 million to the A$7.6 million project. Its July 2025–June 2028 timeline reaches the halfway point at the end of 2026.",
      },
    ],
  },
  {
    market: "Japan",
    projects: [{
      pin: { x: 700, y: 141, above: true },
      deployed: false,
      status: "Market development",
      detail: "An exclusive agent is building a local service network.",
    }],
  },
  {
    market: "Taiwan",
    projects: [
      {
        pin: { x: 675, y: 173, above: false },
        deployed: true,
        status: "Operating",
        detail: "PV Circulator operates under a hardware-as-a-service (HaaS) model.",
      },
      {
        state: "Miaoli",
        deployed: false,
        status: "Planned",
        detail: "A separate government build-operate-transfer (BOT) project in the county’s hydrogen zone is scheduled to start producing hydrogen from recovered silicon in late 2027.",
      },
    ],
  },
];

function MarketMap() {
  return <div className={s.footprint}>
    <div className={s.map} aria-hidden="true">
      <img loading="lazy" src="/images/home-footprint.svg" alt="" />
      {expansionMarkets.map(({market, projects}) => projects.map(({state, pin, deployed}) => pin &&
        <span key={state ?? market} data-state={state} data-above={pin.above} data-deployed={deployed}
          style={{left: pin.x / 820 * 100 + "%", top: pin.y / 410 * 100 + "%"}}>{state ?? market}</span>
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
            <dd key={state ?? status} data-deployed={deployed}>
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
  mission: [null, <SolarCycle />],
  opportunity: ["Installed material value and projected panel retirements by market",
    <MarketViews fleet={<Markets world={globalMarket} markets={regionalMarkets} />} retirements={<RetirementPressure />} />],
  "recycling-costs": ["Modeled recycling costs in China and silver concentration by method", <RecyclingCosts />],
  policies: [null, <PolicyTable />],
  process: ["Potential uses for the materials in one MW of retired panels", <Impact />],
  easycycle: ["How four stakeholders use EasyCycle recycling records", <BatchHistory />],
  economics: ["Equipment buyer economics per MW of retired panels", <Economics />],
  "regulatory-drivers": ["Deployable recycling and PV Circulator Mobile", <div id="deployable"><Expansion /></div>],
  feedstock: ["Potential benefits for an owner retiring 1 MW of solar panels", <OwnerBenefits />],
  scale: ["Financing, sales assumptions and milestones", <div className={s.volumes}>
    <h3 className={s.offerTitle}>What would ten lines represent?</h3>
    <TenLineValue />
    <section className={s.checkpoints}>
      <h3>How to track progress after funding</h3>
      <dl>
        <div><dt>12 months</dt><dd>Compare orders, deliveries and lines in operation. Measure the time from order to commissioning.</dd></div>
        <div><dt>24 months</dt><dd>Track material volumes sold, batches accepted and the number of qualified buyers.</dd></div>
        <div><dt>36 months</dt><dd>Review repeat orders, gross profit per line and the cash tied up between purchase and payment.</dd></div>
      </dl>
      <div className={s.fine}>Suggested review points. Actual deployment depends on permits, partners and customer orders.</div>
    </section>
  </div>],
  roadmap: ["Operations and expansion by market", <MarketMap />],
  inquiry: ["Investor review topics", <div className={s.contact}>
    <div className={s.recap}><b>What would you like to review?</b>Explore the assumptions behind the investment case before you request a briefing.</div>
    <a href="#roadmap">Operations and order status ↑</a>
    <a href="#offtake">Cell powder economics ↑</a>
    <a href="#scale">Use of funds and milestones ↑</a>
    <details>
      <summary>Other project inquiries</summary>
      <small>Project inquiries</small>
      <h3>How can we help with your project?</h3>
      <a href="/business-case/">Model a recycling business →</a>
      <a href="/solutions/inquiry/?topic=offtake">Discuss material offtake →</a>
      <a href="/easycycle/">Explore EasyCycle →</a>
      <a href="/recycling/">Recycle panels in California →</a>
    </details>
  </div>],
} satisfies Record<string,[string | null,ReactNode]>;

export type ChartId = keyof typeof charts;
export function Chart({id}: {id:ChartId}) {
  const [heading,graphic] = charts[id];
  return <figure className={s.figure} aria-label={heading ?? undefined}>{graphic}</figure>;
}
