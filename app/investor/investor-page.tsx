import { translate, localHref, type OurSolutionLocale } from "../../lib/i18n/narrative";
import type { ReactNode } from "react";
import { PublicHeader } from "../components/public-header";
import "../components/review-home.css";
import { Chart, type ChartId } from "./charts";
import { FleetSummary } from "./opportunity";
import { CompanyRevenue, CustomerSummary, OperatorEarnings } from "./economics";
import { LineTour } from "./line-tour";
import { FeederWaves } from "./supply";
import { BusinessModel, CompanyEconomics } from "./transactions";
import { NetworkEffect } from "./network";
import { OfftakeMaterials } from "../components/material-network";
import { Extra } from "./extra";
import { Inquiry } from "./inquiry";
import { Circulator } from "../components/solution-chapters";
import platform from "../components/platform.module.css";
import s from "./overview.module.css";

function Chapter({ locale, id, label, heading, children, extras}: {
  id:ChartId; label:string; heading:ReactNode; children:ReactNode; extras?:ReactNode;
} & { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const previousAnchor: Partial<Record<ChartId, string>> = { inquiry: "closing", scale: "network" };
  return <article id={id}>
    <div><small id={previousAnchor[id]}>{label}</small><h2>{heading}</h2>{children}</div>
    <div><Chart locale={locale} id={id} /></div>
    {extras && <section className={s.extras} aria-label={t("{0} details", label)}>{extras}</section>}
  </article>;
}

export function InvestorPage({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const request = <a className={s.action} href="#inquiry">{t("Request investor materials ↓")}</a>;
  return (
    <div className={`pv-review pv-light-nav os-typography ${s.page}`}>
      <PublicHeader solid locale={locale} languagePath="/investor/" />
      <main className={s.brief}>
        <article id="overview" className={s.hero}>
          <div>
            <small>{t("Investment overview")}</small>
            <h1>{t("One equipment sale can lead to years of material supply.")}</h1>
            <p>{t("We sell PV Circulator lines to solar panel recyclers. We can buy qualifying materials from several sites under offtake agreements and combine them to fulfill a refiner’s request.")}</p>
            <p>{t("{0} to deploy more lines and qualify materials with buyers.", <strong>{t("We’re raising US$10 million")}</strong>)}</p>
            <div className={s.actions}>{request}</div>
            <details id="notice">
              <summary>{t("Important information")}</summary>
              <small>{t("Investor notice")}</small>
              <h2>{t("What’s operating today, and what’s modeled?")}</h2>
              <p>{t("{0} We process retired panels in Menifee, California. Our facility gives us a place to test how different panels run through the equipment and whether recovered materials meet buyer specifications.", <strong>{t("In operation.")}</strong>)}</p>
              <p>{t("{0} The recycler examples describe potential outcomes for equipment buyers. The cell powder example explains how a material transaction could generate gross profit. The five-year model illustrates how equipment deliveries and material sales could contribute to company revenue. The ten-line scenario shows the gross value of materials at full capacity. These examples do not forecast PV Circonomy’s revenue or earnings.", <strong>{t("Illustrative scenarios.")}</strong>)}</p>
              <p>{t("This page is for general information only. It is not an offer to sell, or a solicitation of an offer to buy, any security. Forward-looking statements about plans, timing, markets, products, and research involve technical, regulatory, and market risks. Actual results may differ materially.")}</p>
            </details>
          </div>
          <div>
            <figure className={s.progress}>
              <img src="/images/easycycle-menifee.webp" alt={t("PV Circulator recycling line in Menifee, California")} fetchPriority="high" />
              <dl>
                <div><dt>{t("California")}</dt><dd>{t("Operating{0}Permitted facility", <br />)}</dd></div>
                <div><dt>{t("Taiwan")}</dt><dd>{t("Operating{0}PV Circulator (HaaS)", <br />)}</dd></div>
                <div><dt>{t("Texas")}</dt><dd>{t("Order received{0}Expected to ship Q2 2027", <br />)}</dd></div>
                <div><dt>{t("Australia")}</dt><dd>{t("CRC-P Round 17 · QUAD{0}2027 rollout planned", <br />)}</dd></div>
              </dl>
            </figure>
          </div>
        </article>

        <Chapter locale={locale} id="roadmap" label={t("Commercial traction")} heading={t("From our own plant to a customer’s line.")}>
          <p>{t("{0} In Menifee, we process panels commercially under a California Department of Toxic Substances Control permit and test recovered materials against buyer specifications. In Taiwan, we provide PV Circulator as a service.", <strong>{t("California and Taiwan.")}</strong>)}</p>
          <p>{t("{0} A customer has ordered a line for its own operation. We expect to ship it in Q2 2027. This lets us enter a new market without building another plant of our own.", <strong>{t("Texas.")}</strong>)}</p>
          <p>{t("{0} Through the Australian Government’s {1}, we plan to deploy PV Circulator in Australia in 2027 so local operators can recycle retired solar panels.", <strong>{t("Australia.")}</strong>, <a href="https://business.gov.au/grants-and-programs/quad-clean-energy-supply-chain-diversification-program">{t("Quad Clean Energy Supply Chain Diversification Program")}</a>)}</p>
          <p>{t("Our 2027 plans also include building local capacity to reuse recovered materials and manufacture PV Circulator equipment. These plans depend on permits and local partnerships.")}</p>
          <p>{t("In a separate CRC-P project, Second Life Solar leads {0}. The team uses cell powder recovered by PV Circulator to develop a process for turning silicon from retired panels into these alloys.", <a href="https://business.gov.au/grants-and-programs/cooperative-research-centres-projects-crcp-grants/crc-projects-selection-round-outcomes#round-17">{t("From Panels to Products: Aluminium-Silicon Alloys from PV Waste")}</a>)}</p>
          <a href={localHref(locale, "/#operating")}>{t("View projects by location →")}</a>
        </Chapter>

        <BusinessModel locale={locale} />

        <CompanyEconomics locale={locale} materials={<OfftakeMaterials locale={locale} eyebrow={t("Offtake by material")} />}>
          <details>
            <summary>{t("Offtake terms and eligible markets")}</summary>
            <small>{t("Material offtake")}</small>
            <h3>{t("Which projects qualify?")}</h3>
            <p>{t("Local buyers often take aluminum frames, cables and junction boxes. We arrange offtake for qualifying EVA, backsheets and cell powder, plus glass in the U.S.")}</p>
            <p>{t("Guaranteed offtake is available with a PV Circulator purchase or a trial-based purchase order. During project review, we confirm site availability and agree on specifications, minimum quantities, and pricing. Materials must meet those specifications without secondary treatment.")}</p>
            <p>{t("We support qualifying projects in the United States, Australia, the European Union, the United Kingdom, Canada, and Japan. Glass offtake is available only in the United States.")}</p>
          </details>
        </CompanyEconomics>

        <Chapter locale={locale} id="opportunity" label={t("Market opportunity")} heading={t("How much material will become available?")}>
          <FleetSummary locale={locale} />
          <p>{t("Under the 18-year early-loss scenario, we estimate that retired solar panels will total {0} Panels installed together often retire around the same time. Installation records can help recyclers plan where and when to add capacity.", <strong>{t("442 million metric tons worldwide by 2050.")}</strong>)}</p>
          <p>{t("We expect the annual weight of retired panels to rise globally from {0} Over the same period, the U.S. figure could rise ninefold, from 1.87 to 16.93 kg per person (about 4 to 37 pounds).", <strong>{t("0.67 kg per person in 2030 to 4.44 kg in 2050.")}</strong>)}</p>
          <details>
            <summary>{t("How do retirements vary by market?")}</summary>
            <small>{t("2050 projections")}</small>
            <h3>{t("Retired panels per person")}</h3>
            <p>{t("Australia leads the markets shown, with a projected 84.42 kg per person in 2050, nearly five times the U.S. estimate. We project 12.60 kg in Japan, 11.43 kg in Europe, 10.22 kg in China, and 9.06 kg in Taiwan.")}</p>
          </details>
        </Chapter>

        <Chapter locale={locale} id="regulatory-drivers" label={t("Why now")} heading={t("What happens when whole solar farms retire?")} extras={<>
          <Extra id="recycling-costs" title={t("How transport and disposal affect recycling costs")}>
            <div>
              <small>{t("Recycling economics")}</small>
              <h3>{t("What drives recycling costs")}</h3>
              <p>{t("A recycler pays for transportation and processing before a buyer pays for any material. Three problems can leave the operator dependent on processing fees.")}</p>
              <ul>
                <li>{t("{0} Panels retire everywhere, but recycling plants sit in a few places. Long hauls can take a large share of the cost, and plants struggle to stay busy as retirements arrive unevenly by region and year.", <strong>{t("Too far from the panels.")}</strong>)}</li>
                <li>{t("{0} Shredding mixes materials together. Thermal glass removal leaves a cell laminate that still needs treatment. Much of what comes out goes to further processing or disposal instead of to buyers.", <strong>{t("Too little clean output.")}</strong>)}</li>
                <li>{t("{0} If a buyer cannot verify purity or origin, the recycler may have to sell mixed material at a discount.", <strong>{t("Too little value kept.")}</strong>)}</li>
              </ul>
              <p>{t("Local processing can cut freight costs. Clean separation and a record of origin help recyclers reach buyers who pay for quality.")}</p>
            </div>
            <Chart locale={locale} id="recycling-costs" />
          </Extra>
          <Extra id="policies" title={t("Recycling requirements by market and the five-year outlook")}>
            <div>
              <small>{t("Regulatory outlook")}</small>
              <h3>{t("How policy could change")}</h3>
              <p>{t("These are possible changes in Europe and other markets. Timing and requirements depend on local rules.")}</p>
              <table className={s.policyShift} aria-label={t("Current practices and potential policy developments over the next five years")}>
                <thead><tr><th scope="col">{t("Today")}</th><th scope="col">{t("Next 5 years · outlook")}</th></tr></thead>
                <tbody>
                  <tr><td>{t("WEEE compliance")}</td><td>{t("Expanded producer responsibility")}</td></tr>
                  <tr><td>{t("Waste treatment & reporting")}</td><td>{t("Digital product passport")}</td></tr>
                  <tr><td>{t("ESG disclosure")}</td><td>{t("Mandatory material traceability")}</td></tr>
                  <tr><td>{t("Recycling targets")}</td><td>{t("Recycled-content requirements")}</td></tr>
                  <tr><td>{t("Carbon reporting")}</td><td>{t("Circular procurement standards")}</td></tr>
                </tbody>
              </table>
            </div>
            <Chart locale={locale} id="policies" />
          </Extra>
          <Extra id="feedstock" title={t("How local operators find panels to recycle")}>
            <div>
              <small>{t("Panel supply")}</small>
              <h3>{t("Why owners choose a local recycler")}</h3>
              <p>{t("Recycling capacity is only as good as its pipeline. Lower costs and documented emissions reductions give owners a reason to choose us.")}</p>
              <ol className={s.referrals}>
                <li>{t("{0} Each panel’s EasyCycle passport shows how much less CO₂e the recycling process emits compared with other methods. Owners can share these estimates in ESG reports alongside their Scope 3 figures.", <strong>{t("Give owners the carbon result.")}</strong>)}</li>
                <li>{t("{0} Recovering higher-value materials helps recyclers keep fees down. A nearby recycler and a clear price per pound help owners avoid extra hauling costs and high, opaque processing fees.", <strong>{t("Lower the cost of retirement.")}</strong>)}</li>
                <li>{t("{0} Owners contact PV Circonomy once. We refer each project to the nearest PV Circulator operator, helping recyclers keep their lines full.", <strong>{t("Route panels to our recyclers.")}</strong>)}</li>
              </ol>
              <a className={s.action} href="/recycling/#pricing">{t("Retiring panels? Get a quote →")}</a>
            </div>
            <Chart locale={locale} id="feedstock" />
          </Extra>
        </>}>
          <p>{t("Panels installed together often retire together. A fixed plant may face a rush of deliveries followed by years of spare capacity. A modular line can move to the next project.")}</p>
          <p>{t("{0} Victoria, Australia, bans solar panels from landfills. California allows qualifying hazardous waste panels to be handled as universal waste. Requirements vary by jurisdiction.", <strong>{t("Disposal rules limit owners’ options.")}</strong>)}</p>
          <p>{t("{0} A record of where each batch came from helps buyers verify its origin. Manufacturers can combine it with production records to support recycled content claims.", <strong>{t("Buyers need evidence.")}</strong>)}</p>
          <details>
            <summary>{t("When could the next retirement wave reach California?")}</summary>
            <small>{t("California solar farms")}</small>
            <h3>{t("Why panels retire in waves")}</h3>
              <p>{t("The California Solar Initiative launched in 2007. Imagine several solar farms built around that time along one local power line, or distribution feeder. When owners replace their panels, thousands can retire at once.")}</p>
              <FeederWaves locale={locale} />
              <p>{t("{0} In {1}, owners replace panels on the same feeder in 2027 and again in 2047. During that 20-year gap, a fixed plant could sit idle or pay to haul panels from farther away.", <strong>{t("What happens after the rush?")}</strong>, <a href="https://www.linkedin.com/feed/update/urn:li:activity:7536988144127168512/">{t("our California example")}</a>)}</p>
              <p>{t("{0} Recyclers can set up PV Circulator at or near each site. That can shorten the trip for thousands of panels and keep one line working across several projects.", <strong>{t("Move the line to the next project.")}</strong>)}</p>
              <a href={localHref(locale, "/business-case/?market=US")}>{t("Model a local recycling project →")}</a>
          </details>
        </Chapter>
        <article id="platform" className={platform.platform}>
          <div className={platform.content}>
            <small>{t("The platform")}</small>
            <h2>{t("Three solutions.{0}One circular system.", <br />)}</h2>
            <p>{t("We separate panels close to where they retire, develop new uses for the recovered materials and document each batch from pickup to sale.")}</p>
            <div className={`${platform.columns} ${s.solutions}`}>
              <section>
                <img loading="lazy" src="/images/system-pv-circulator-hd.png" alt={t("PV Circulator modular panel recycling line")} />
                <h3>PV Circulator</h3>
                <p>{t("Separates solar panels layer by layer.")}</p>
                <ul>
                  <li>{t("No chemicals, heat, or process water")}</li>
                  <li>{t("99.3% recovery by weight in SGS testing")}</li>
                  <li>{t("One panel per minute at rated speed, under 1 kWh per panel")}</li>
                  <li>{t("Modular lines for facility, on-site, or near-site deployment")}</li>
                </ul>
                <a href="/recycling/">{t("Explore recycling services →")}</a>
              </section>
              <section>
                <img loading="lazy" src="/images/system-upcycling-hd.png" alt={t("Recovered silicon can produce hydrogen for fuel cells that supply electricity to buildings.")} />
                <h3>Material Upcycling</h3>
                <p>{t("Develops higher-value uses for recovered materials.")}</p>
                <ul>
                  <li>{t("Glass → pozzolan, replacing part of the cement in concrete")}</li>
                  <li>{t("EVA → recycled polymers for footwear and consumer products")}</li>
                  <li>{t("Silicon → hydrogen and sodium silicate")}</li>
                </ul>
              </section>
              <section>
                <img loading="lazy" src="/images/system-easycycle-hd.png" alt={t("EasyCycle recycling passport showing recovery, energy use and emissions records")} />
                <h3>EasyCycle</h3>
                <p>{t("Records the origin, processing and destination of each batch.")}</p>
                <ul>
                  <li>{t("Connects origin, recycling process, and downstream use")}</li>
                  <li>{t("Supports ESG reporting, EPR compliance, and digital product passports")}</li>
                  <li>{t("Builds the record base for material trading, certification, and financing")}</li>
                </ul>
              </section>
            </div>
            <section className={s.extras} aria-label={t("Platform details")}>
              <Extra id="performance" title={t("Watch all seven stations of the PV Circulator line")}>
                <Circulator locale={locale} investor><LineTour locale={locale} /></Circulator>
              </Extra>
              <Extra id="process" title={t("What 1 MW of retired panels could become")}>
                <div>
                  <small>{t("Material upcycling")}</small>
                  <h3>{t("What could buyers make with recovered materials?")}</h3>
                  <p>{t("Recyclers can usually sell junction boxes, cables, and aluminum frames locally. Finding buyers for glass, cell powder, and plastics is harder. In eligible markets, PV Circonomy coordinates every step from collection and processing to the final sale.")}</p>
                  <p>{t("{0} A concrete producer tests strength when glass replaces part of the cement. A footwear manufacturer tests how well recycled foam holds up. A refiner measures how much silver the cell powder contains.", <strong>{t("Each buyer has a different test.")}</strong>)}</p>
                  <p>{t("These applications are in development. The examples show how far the recovered materials could go if they meet buyer specifications.")}</p>
                  <a href={localHref(locale, "/material-upcycling/")}>{t("Explore Material Upcycling →")}</a>
                </div>
                <Chart locale={locale} id="process" />
              </Extra>
              <Extra id="easycycle" title={t("What an EasyCycle recycling record can prove")}>
                <div>
                  <small>EasyCycle</small>
                  <h3>{t("Trace each batch from pickup to sale")}</h3>
                  <p>{t("EasyCycle links each pickup to the materials a recycler ships. When PV Circonomy combines batches from several recyclers to fill a larger order, buyers can still trace each batch back to its source.")}</p>
                  <p>{t("{0} A buyer can compare quality across deliveries. If a shipment falls short, the recycler can use the batch history to investigate and show what changed before the next order.", <strong>{t("Why order again?")}</strong>)}</p>
                  <p>{t("A receipt confirms delivery. To substantiate a recycled content claim, a brand also needs production records showing how much material went into the product. Using solar panel EVA in footwear is still in development.")}</p>
                  <a href={localHref(locale, "/easycycle/")}>{t("Explore EasyCycle →")}</a>
                </div>
                <Chart locale={locale} id="easycycle" />
              </Extra>
            </section>
          </div>
        </article>
        <NetworkEffect locale={locale} />

        <Chapter locale={locale} id="economics" label={t("Customer economics")} heading={t("What can a recycler earn per MW?")}>
          <CustomerSummary locale={locale} />
          <OperatorEarnings locale={locale} />
          <p>{t("Both examples describe an equipment buyer’s project. Returns depend on finding buyers for the materials and securing enough panels to keep the line running. {0}", <a href="#company-revenue">{t("Model PV Circonomy’s revenue ↓")}</a>)}</p>
          <details>
            <summary>{t("How long could payback take?")}</summary>
            <small>{t("Equipment investment")}</small>
            <h3>{t("How throughput affects payback")}</h3>
            <p>{t("A separate equipment buyer example estimates payback in under two years as a line ramps up to 94 MW annually by year five. The result depends on initial investment and cash flow during ramp-up. Use your site’s volume, costs, and fees to test it.")}</p>
          </details>
        </Chapter>

        <CompanyRevenue locale={locale} />

        <Chapter locale={locale} id="scale" label={t("Expansion and use of funds")} heading={t("Why raise capital now?")}>
          <p className={s.callout}>{t("{0} We plan to deploy 10 PV Circulator lines, starting in the United States, Australia, and Japan. At 100 MW per line, the network could recycle 1 GW of retired panels a year.", <strong>{t("We’re raising US$10 million to expand our recycling network.")}</strong>)}</p>
          <dl className={`hn-metrics ${s.singleMetric}`}>
            <div><dt>{t("Estimated time for recycling permit approval")}</dt><dd>{t("6–12 months")}</dd></div>
          </dl>
          <p>{t("Most countries require a permit to recycle solar panels. Through strategic partnerships, we plan to supply PV Circulator lines to selected recyclers and help them apply early.")}</p>
          <ol className={s.growth}>
            <li>{t("{0} Build, ship and commission lines for our partners.", <strong>{t("Equipment.")}</strong>)}</li>
            <li>{t("{0} Buy and test qualifying batches and cover freight before buyers pay us.", <strong>{t("Material supply.")}</strong>)}</li>
            <li>{t("{0} Develop local manufacturing, recycling and reuse in Australia and a service network in Japan.", <strong>{t("Market expansion.")}</strong>)}</li>
          </ol>
          <p>{t("More lines let us pool material to fill larger orders. Repeat orders can improve returns and attract more recyclers to PV Circulator.")}</p>
          {request}
        </Chapter>

        <Chapter locale={locale} id="mission" label={t("Leadership team")} heading={t("Who brings the technology to market?")}>
          <div id="people">
            <dl className={s.leaders}>
              <dt>
                <a href="https://humeco.nutn.edu.tw/teacherfulltime_view.aspx?item=20261013163254647" hrefLang="zh-Hant">
                  <strong>Dr. Yaw-Shyan Fu</strong>
                </a>
              </dt>
              <dd>{t("Founder · Professor at National University of Tainan")}</dd>
              <dt><strong>Andrew Hung</strong></dt>
              <dd>{t("Co-founder and CEO of TSGC and PV Circonomy")}</dd>
              <dt><strong>Terry Ko</strong></dt>
              <dd>{t("Chief Operating Officer, TSGC and PV Circonomy")}</dd>
            </dl>
            <p>{t("{0} Researchers at National University of Tainan developed a way to separate bonded panel layers. In 2022 our parent company, TSGC, began turning that research into industrial equipment. PV Circulator received CES Innovation Awards recognition in 2024.", <strong>{t("Research and engineering in Taiwan.")}</strong>)}</p>
            <p>{t("{0} Our Menifee team measures how different panel designs affect throughput, glass purity and material quality. Operators share their results with engineers to guide the next equipment tests.", <strong>{t("Operations in California.")}</strong>)}</p>
            <p>{t("{0} We work with local operators on supply agreements and with refiners and manufacturers on the grades and quantities they need.", <strong>{t("Commercial partnerships.")}</strong>)}</p>
          </div>
          <a href="/about-us/">{t("Meet PV Circonomy →")}</a>
        </Chapter>

        <Chapter locale={locale} id="inquiry" label={t("Investor relations")} heading={t("Request investor materials")}>
          <p>{t("Tell us which projects, transaction assumptions or funding milestones you’d like to review. You can also request a meeting with our team. We review each inquiry and may ask for a confidentiality agreement before sharing additional information.")}</p>
          <Inquiry locale={locale} />
        </Chapter>
      </main>
    </div>
  );
}
