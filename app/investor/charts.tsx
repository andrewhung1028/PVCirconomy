import { translate, localHref, type OurSolutionLocale } from "../../lib/i18n/narrative";
import { Impact } from "./impact";
import { BatchHistory, Expansion } from "./supply";
import { OwnerBenefits } from "./panel-supply";
import { Economics, TenLineValue } from "./economics";
import { InstalledMarkets, PolicyTable, RecyclingCosts, RetirementPressure } from "./opportunity";
import { DelegationPhoto } from "./delegation-photo";
import { MarketViews } from "./markets";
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

function MarketMap({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const expansionMarkets: { market: string; projects: ExpansionProject[] }[] = [
    {
      market: t("United States"),
      projects: [
        {
          state: "California", pin: { x: 161, y: 147, above: true },
          deployed: true,
          status: t("Operating"),
          detail: t("We recycle panels commercially in Menifee under a state permit."),
        },
        {
          state: "Texas", pin: { x: 197, y: 152, above: false },
          deployed: false,
          status: t("Equipment order received"),
          detail: t("We plan to ship in Q2 2027."),
        },
      ],
    },
    {
      market: t("Europe"),
      projects: [{
        pin: { x: 440, y: 105, above: true },
        deployed: false,
        status: t("Partnerships in progress"),
        detail: t("A Southern European developer is evaluating a local plant and regional distribution."),
      }],
    },
    {
      market: t("Australia"),
      projects: [
        {
          pin: { x: 703, y: 300, above: false },
          deployed: false,
          status: "QUAD",
          detail: t("In 2027, we plan to deploy PV Circulator in Australia to build local solar panel recycling capacity."),
        },
        {
          status: "CRC-P Round 17",
          detail: t("RMIT University and Rio Tinto are among the eight partners developing aluminium-silicon alloys. The Australian Government awarded A$3 million to the A$7.6 million project. Its July 2025–June 2028 timeline reaches the halfway point at the end of 2026."),
        },
      ],
    },
    {
      market: t("Japan"),
      projects: [{
        pin: { x: 700, y: 141, above: true },
        deployed: false,
        status: t("Market development"),
        detail: t("An exclusive agent is building a local service network."),
      }],
    },
    {
      market: t("Taiwan"),
      projects: [
        {
          pin: { x: 675, y: 173, above: false },
          deployed: true,
          status: t("Operating"),
          detail: t("PV Circulator operates under a hardware-as-a-service (HaaS) model."),
        },
        {
          state: "Miaoli",
          deployed: false,
          status: t("Planned"),
          detail: t("A separate government build-operate-transfer (BOT) project in the county’s hydrogen zone is scheduled to start producing hydrogen from recovered silicon in late 2027."),
        },
      ],
    },
  ];
  return <div className={s.footprint}>
    <div className={s.map} aria-hidden="true">
      <img loading="lazy" src="/images/home-footprint.svg" alt="" />
      {expansionMarkets.map(({market, projects}) => projects.map(({state, pin, deployed}) => pin &&
        <span key={state ?? market} data-state={state} data-above={pin.above} data-deployed={deployed}
          style={{left: pin.x / 820 * 100 + "%", top: pin.y / 410 * 100 + "%"}}>{state ? t(state) : market}</span>
      ))}
    </div>
    <div className={s.legend}>
      <span data-deployed="true">{t("Deployed")}</span>
      <span data-deployed="false">{t("Planned")}</span>
    </div>
    <dl className={s.status}>
      {expansionMarkets.map(({market, projects}) =>
        <div key={market}>
          <dt><b>{market}</b></dt>
          {projects.map(({state, status, detail, deployed}) =>
            <dd key={state ?? status} data-deployed={deployed}>
              <b>{state && t(state) + " · "}{status}{locale === "en-US" ? "." : "。"}</b> {detail}
            </dd>
          )}
        </div>
      )}
    </dl>
  </div>;
}

function chartEntries(locale: OurSolutionLocale) {
  const t = translate(locale);
  return {
  mission: [null, <DelegationPhoto locale={locale} />],
  opportunity: [t("Installed material value and projected panel retirements by market"),
    <MarketViews locale={locale} fleet={<InstalledMarkets locale={locale} />} retirements={<RetirementPressure locale={locale} />} />],
  "recycling-costs": [t("Modeled recycling costs in China and silver concentration by method"), <RecyclingCosts locale={locale} />],
  policies: [null, <PolicyTable locale={locale} />],
  process: [t("Potential uses for the materials in one MW of retired panels"), <Impact locale={locale} />],
  easycycle: [t("How four stakeholders use EasyCycle recycling records"), <BatchHistory locale={locale} />],
  economics: [t("Equipment buyer economics per MW of retired panels"), <Economics locale={locale} />],
  "regulatory-drivers": [t("Deployable recycling and PV Circulator Mobile"), <div id="deployable"><Expansion locale={locale} /></div>],
  feedstock: [t("Potential benefits for an owner retiring 1 MW of solar panels"), <OwnerBenefits locale={locale} />],
  scale: [t("Financing, sales assumptions and milestones"), <div className={s.volumes}>
    <h3 className={s.offerTitle}>{t("What would ten lines represent?")}</h3>
    <TenLineValue locale={locale} />
    <section className={s.checkpoints}>
      <h3>{t("How to track progress after funding")}</h3>
      <dl>
        <div><dt>{t("12 months")}</dt><dd>{t("Compare orders, deliveries and lines in operation. Measure the time from order to commissioning.")}</dd></div>
        <div><dt>{t("24 months")}</dt><dd>{t("Track material volumes sold, batches accepted and the number of qualified buyers.")}</dd></div>
        <div><dt>{t("36 months")}</dt><dd>{t("Review repeat orders, gross profit per line and the cash tied up between purchase and payment.")}</dd></div>
      </dl>
      <div className={s.fine}>{t("Suggested review points. Actual deployment depends on permits, partners and customer orders.")}</div>
    </section>
  </div>],
  roadmap: [t("Operations and expansion by market"), <MarketMap locale={locale} />],
  inquiry: [t("Investor review topics"), <div className={s.contact}>
    <div className={s.recap}>{t("{0}Explore the assumptions behind the investment case before you request a briefing.", <b>{t("What would you like to review?")}</b>)}</div>
    <a href="#roadmap">{t("Operations and order status ↑")}</a>
    <a href="#offtake">{t("Cell powder economics ↑")}</a>
    <a href="#scale">{t("Use of funds and milestones ↑")}</a>
    <details>
      <summary>{t("Other project inquiries")}</summary>
      <small>{t("Project inquiries")}</small>
      <h3>{t("How can we help with your project?")}</h3>
      <a href={localHref(locale, "/business-case/")}>{t("Model a recycling business →")}</a>
      <a href="/solutions/inquiry/?topic=offtake">{t("Discuss material offtake →")}</a>
      <a href={localHref(locale, "/easycycle/")}>{t("Explore EasyCycle →")}</a>
      <a href="/recycling/">{t("Recycle panels in California →")}</a>
    </details>
  </div>],
} satisfies Record<string,[string | null,ReactNode]>;

}

export type ChartId = keyof ReturnType<typeof chartEntries>;
export function Chart({ locale, id}: {id:ChartId} & { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const [heading,graphic] = chartEntries(locale)[id];
  return <figure className={s.figure} aria-label={heading ?? undefined}>{graphic}</figure>;
}
