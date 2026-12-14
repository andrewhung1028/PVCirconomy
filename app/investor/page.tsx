import type { ReactNode } from "react";
import { PublicHeader } from "../components/public-header";
import "../components/review-home.css";
import { Chart, type ChartId } from "./charts";
import { CompanyRevenue, OperatorEarnings } from "./economics";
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

const title = "Investors | PV Circonomy";
export const revalidate = 300;
export const metadata = {
  title,
  icons: { icon: "/images/pv-infinity.svg" },
  description: "Explore how PV Circonomy is building a global supply chain for materials recovered from solar panels through local recycling, equipment sales, and material offtake.",
  alternates: { canonical: "/investor/" },
  openGraph: { title, description: "One equipment sale can lead to years of material supply.", url: "/investor/" },
};

const request = <a className={s.action} href="#inquiry">Request investor materials ↓</a>;

function Chapter({id, label, heading, children, extras}: {
  id:ChartId; label:string; heading:ReactNode; children:ReactNode; extras?:ReactNode;
}) {
  const previousAnchor: Partial<Record<ChartId, string>> = { inquiry: "closing", scale: "network" };
  return <article id={id}>
    <div><small id={previousAnchor[id]}>{label}</small><h2>{heading}</h2>{children}</div>
    <div><Chart id={id} /></div>
    {extras && <section className={s.extras} aria-label={label + " details"}>{extras}</section>}
  </article>;
}

export default function InvestorPage() {
  return (
    <div className={`pv-review pv-light-nav os-typography ${s.page}`}>
      <PublicHeader solid />
      <main className={s.brief}>
        <article id="overview" className={s.hero}>
          <div>
            <small>Investment overview</small>
            <h1>One equipment sale can lead to years of material supply.</h1>
            <p>We sell PV Circulator lines to solar panel recyclers. We can buy qualifying materials from several sites under offtake agreements and combine them to fulfill a refiner’s request.</p>
            <p><strong>We’re raising US$10 million</strong> to deploy more lines and qualify materials with buyers.</p>
            <div className={s.actions}>{request}</div>
            <details id="notice">
              <summary>Important information</summary>
              <small>Investor notice</small>
              <h2>What’s operating today, and what’s modeled?</h2>
              <p><strong>In operation.</strong> We process retired panels in Menifee, California. Our facility gives us a place to test how different panels run through the equipment and whether recovered materials meet buyer specifications.</p>
              <p><strong>Illustrative scenarios.</strong> The recycler examples describe potential outcomes for equipment buyers. The cell powder example explains how a material transaction could generate gross profit. The five-year model illustrates how equipment deliveries and material sales could contribute to company revenue. The ten-line scenario shows the gross value of materials at full capacity. These examples do not forecast PV Circonomy’s revenue or earnings.</p>
              <p>This page is for general information only. It is not an offer to sell, or a solicitation of an offer to buy, any security. Forward-looking statements about plans, timing, markets, products, and research involve technical, regulatory, and market risks. Actual results may differ materially.</p>
            </details>
          </div>
          <div>
            <figure className={s.progress}>
              <img src="/images/easycycle-menifee.webp" alt="PV Circulator recycling line in Menifee, California" fetchPriority="high" />
              <dl>
                <div><dt>California</dt><dd>Operating<br />Permitted facility</dd></div>
                <div><dt>Taiwan</dt><dd>Operating<br />PV Circulator (HaaS)</dd></div>
                <div><dt>Texas</dt><dd>Order received<br />Expected to ship Q2 2027</dd></div>
                <div><dt>Australia</dt><dd>CRC-P Round 17 · QUAD<br />2027 rollout planned</dd></div>
              </dl>
            </figure>
          </div>
        </article>

        <Chapter id="roadmap" label="Commercial traction" heading="From our own plant to a customer’s line.">
          <p><strong>California and Taiwan.</strong> In Menifee, we process panels commercially under a California Department of Toxic Substances Control permit and test recovered materials against buyer specifications. In Taiwan, we provide PV Circulator as a service.</p>
          <p><strong>Texas.</strong> A customer has ordered a line for its own operation. We expect to ship it in Q2 2027. This lets us enter a new market without building another plant of our own.</p>
          <p><strong>Australia.</strong> Through the Australian Government’s <a href="https://business.gov.au/grants-and-programs/quad-clean-energy-supply-chain-diversification-program">Quad Clean Energy Supply Chain Diversification Program</a>, we plan to deploy PV Circulator in Australia in 2027 so local operators can recycle retired solar panels.</p>
          <p>Our 2027 plans also include building local capacity to reuse recovered materials and manufacture PV Circulator equipment. These plans depend on permits and local partnerships.</p>
          <p>In a separate CRC-P project, Second Life Solar leads <a href="https://business.gov.au/grants-and-programs/cooperative-research-centres-projects-crcp-grants/crc-projects-selection-round-outcomes#round-17">From Panels to Products: Aluminium-Silicon Alloys from PV Waste</a>. The team uses cell powder recovered by PV Circulator to develop a process for turning silicon from retired panels into these alloys.</p>
          <a href="/#operating">View projects by location →</a>
        </Chapter>

        <BusinessModel />

        <CompanyEconomics materials={<OfftakeMaterials eyebrow="Offtake by material" />}>
          <details>
            <summary>Offtake terms and eligible markets</summary>
            <small>Material offtake</small>
            <h3>Which projects qualify?</h3>
            <p>Local buyers often take aluminum frames, cables and junction boxes. We arrange offtake for qualifying EVA, backsheets and cell powder, plus glass in the U.S.</p>
            <p>Guaranteed offtake is available with a PV Circulator purchase or a trial-based purchase order. During project review, we confirm site availability and agree on specifications, minimum quantities, and pricing. Materials must meet those specifications without secondary treatment.</p>
            <p>We support qualifying projects in the United States, Australia, the European Union, the United Kingdom, Canada, and Japan. Glass offtake is available only in the United States.</p>
          </details>
        </CompanyEconomics>

        <Chapter id="opportunity" label="Market opportunity" heading="How much material will become available?">
          <p><strong>The U.S. solar fleet already holds about $32B of materials.</strong> U.S. solar capacity reached 310 GWdc by September 2026. We valued the materials in those panels at November 2026 benchmark prices, before recovery losses and costs.</p>
          <p>Silver and aluminum make up about 80% of that value. Glass accounts for 70% of the weight but about 7% of the value. Only a fraction of the fleet retires each year.</p>
          <p>Our model projects that retired solar panels will total <strong>442 million metric tons worldwide by 2050.</strong> Panels installed together often retire around the same time. Installation records can help recyclers plan where and when to add capacity.</p>
          <p>We expect the annual weight of retired panels to rise globally from <strong>0.67 kg per person in 2030 to 4.44 kg in 2050.</strong> Over the same period, the U.S. figure could rise ninefold, from 1.87 to 16.93 kg per person (about 4 to 37 pounds).</p>
          <details>
            <summary>How do retirements vary by market?</summary>
            <small>2050 projections</small>
            <h3>Retired panels per person</h3>
            <p>Australia leads the markets shown, with a projected 84.42 kg per person in 2050, nearly five times the U.S. estimate. We project 12.60 kg in Japan, 11.43 kg in Europe, 10.22 kg in China, and 9.06 kg in Taiwan.</p>
          </details>
        </Chapter>

        <Chapter id="regulatory-drivers" label="Why now" heading="What happens when whole solar farms retire?" extras={<>
          <Extra id="recycling-costs" title="How transport and disposal affect recycling costs">
            <div>
              <small>Recycling economics</small>
              <h3>What drives recycling costs</h3>
              <p>A recycler pays for transportation and processing before a buyer pays for any material. Three problems can leave the operator dependent on processing fees.</p>
              <ul>
                <li><strong>Too far from the panels.</strong> Panels retire everywhere, but recycling plants sit in a few places. Long hauls can take a large share of the cost, and plants struggle to stay busy as retirements arrive unevenly by region and year.</li>
                <li><strong>Too little clean output.</strong> Shredding mixes materials together. Thermal glass removal leaves a cell laminate that still needs treatment. Much of what comes out goes to further processing or disposal instead of to buyers.</li>
                <li><strong>Too little value kept.</strong> If a buyer cannot verify purity or origin, the recycler may have to sell mixed material at a discount.</li>
              </ul>
              <p>Local processing can cut freight costs. Clean separation and a record of origin help recyclers reach buyers who pay for quality.</p>
            </div>
            <Chart id="recycling-costs" />
          </Extra>
          <Extra id="policies" title="Recycling requirements by market and the five-year outlook">
            <div>
              <small>Regulatory outlook</small>
              <h3>How policy could change</h3>
              <p>These are possible changes in Europe and other markets. Timing and requirements depend on local rules.</p>
              <table className={s.policyShift} aria-label="Current practices and potential policy developments over the next five years">
                <thead><tr><th scope="col">Today</th><th scope="col">Next 5 years · outlook</th></tr></thead>
                <tbody>
                  <tr><td>WEEE compliance</td><td>Expanded producer responsibility</td></tr>
                  <tr><td>Waste treatment &amp; reporting</td><td>Digital product passport</td></tr>
                  <tr><td>ESG disclosure</td><td>Mandatory material traceability</td></tr>
                  <tr><td>Recycling targets</td><td>Recycled-content requirements</td></tr>
                  <tr><td>Carbon reporting</td><td>Circular procurement standards</td></tr>
                </tbody>
              </table>
            </div>
            <Chart id="policies" />
          </Extra>
          <Extra id="feedstock" title="How local operators find panels to recycle">
            <div>
              <small>Panel supply</small>
              <h3>Why owners choose a local recycler</h3>
              <p>Recycling capacity is only as good as its pipeline. Lower costs and documented emissions reductions give owners a reason to choose us.</p>
              <ol className={s.referrals}>
                <li><strong>Give owners the carbon result.</strong> Each panel’s EasyCycle passport shows how much less CO₂e the recycling process emits compared with other methods. Owners can share these estimates in ESG reports alongside their Scope 3 figures.</li>
                <li><strong>Lower the cost of retirement.</strong> Recovering higher-value materials helps recyclers keep fees down. A nearby recycler and a clear price per pound help owners avoid extra hauling costs and high, opaque processing fees.</li>
                <li><strong>Route panels to our recyclers.</strong> Owners contact PV Circonomy once. We refer each project to the nearest PV Circulator operator, helping recyclers keep their lines full.</li>
              </ol>
              <a className={s.action} href="/recycling/#pricing">Retiring panels? Get a quote →</a>
            </div>
            <Chart id="feedstock" />
          </Extra>
        </>}>
          <p>Panels installed together often retire together. A fixed plant may face a rush of deliveries followed by years of spare capacity. A modular line can move to the next project.</p>
          <p><strong>Disposal rules limit owners’ options.</strong> Victoria, Australia, bans solar panels from landfills. California allows qualifying hazardous waste panels to be handled as universal waste. Requirements vary by jurisdiction.</p>
          <p><strong>Buyers need evidence.</strong> A record of where each batch came from helps buyers verify its origin. Manufacturers can combine it with production records to support recycled content claims.</p>
          <details>
            <summary>When could the next retirement wave reach California?</summary>
            <small>California solar farms</small>
            <h3>Why panels retire in waves</h3>
              <p>The California Solar Initiative launched in 2007. Imagine several solar farms built around that time along one local power line, or distribution feeder. When owners replace their panels, thousands can retire at once.</p>
              <FeederWaves />
              <p><strong>What happens after the rush?</strong> In <a href="https://www.linkedin.com/feed/update/urn:li:activity:7536988144127168512/">our California example</a>, owners replace panels on the same feeder in 2027 and again in 2047. During that 20-year gap, a fixed plant could sit idle or pay to haul panels from farther away.</p>
              <p><strong>Move the line to the next project.</strong> Recyclers can set up PV Circulator at or near each site. That can shorten the trip for thousands of panels and keep one line working across several projects.</p>
              <a href="/business-case/?market=US">Model a local recycling project →</a>
          </details>
        </Chapter>
        <article id="platform" className={platform.platform}>
          <div className={platform.content}>
            <small>The platform</small>
            <h2>Three solutions.<br />One circular system.</h2>
            <p>We separate panels close to where they retire, develop new uses for the recovered materials and document each batch from pickup to sale.</p>
            <div className={`${platform.columns} ${s.solutions}`}>
              <section>
                <img loading="lazy" src="/images/system-pv-circulator-hd.png" alt="PV Circulator modular panel recycling line" />
                <h3>PV Circulator</h3>
                <p>Separates solar panels layer by layer.</p>
                <ul>
                  <li>No chemicals, heat, or process water</li>
                  <li>99.3% recovery by weight in SGS testing</li>
                  <li>One panel per minute at rated speed, under 1 kWh per panel</li>
                  <li>Modular lines for facility, on-site, or near-site deployment</li>
                </ul>
                <a href="/recycling/">Explore recycling services →</a>
              </section>
              <section>
                <img loading="lazy" src="/images/system-upcycling-hd.png" alt="Recovered silicon can produce hydrogen for fuel cells that supply electricity to buildings." />
                <h3>Material Upcycling</h3>
                <p>Develops higher-value uses for recovered materials.</p>
                <ul>
                  <li>Glass → pozzolan, replacing part of the cement in concrete</li>
                  <li>EVA → recycled polymers for footwear and consumer products</li>
                  <li>Silicon → hydrogen and sodium silicate</li>
                </ul>
              </section>
              <section>
                <img loading="lazy" src="/images/system-easycycle-hd.png" alt="EasyCycle recycling passport showing recovery, energy use and emissions records" />
                <h3>EasyCycle</h3>
                <p>Records the origin, processing and destination of each batch.</p>
                <ul>
                  <li>Connects origin, recycling process, and downstream use</li>
                  <li>Supports ESG reporting, EPR compliance, and digital product passports</li>
                  <li>Builds the record base for material trading, certification, and financing</li>
                </ul>
              </section>
            </div>
            <section className={s.extras} aria-label="Platform details">
              <Extra id="performance" title="Watch all seven stations of the PV Circulator line">
                <Circulator investor><LineTour /></Circulator>
              </Extra>
              <Extra id="process" title="What 1 MW of retired panels could become">
                <div>
                  <small>Material upcycling</small>
                  <h3>What could buyers make with recovered materials?</h3>
                  <p>Recyclers can usually sell junction boxes, cables, and aluminum frames locally. Finding buyers for glass, cell powder, and plastics is harder. In eligible markets, PV Circonomy coordinates every step from collection and processing to the final sale.</p>
                  <p><strong>Each buyer has a different test.</strong> A concrete producer tests strength when glass replaces part of the cement. A footwear manufacturer tests how well recycled foam holds up. A refiner measures how much silver the cell powder contains.</p>
                  <p>These applications are in development. The examples show how far the recovered materials could go if they meet buyer specifications.</p>
                  <a href="/material-upcycling/">Explore Material Upcycling →</a>
                </div>
                <Chart id="process" />
              </Extra>
              <Extra id="easycycle" title="What an EasyCycle recycling record can prove">
                <div>
                  <small>EasyCycle</small>
                  <h3>Trace each batch from pickup to sale</h3>
                  <p>EasyCycle links each pickup to the materials a recycler ships. When PV Circonomy combines batches from several recyclers to fill a larger order, buyers can still trace each batch back to its source.</p>
                  <p><strong>Why order again?</strong> A buyer can compare quality across deliveries. If a shipment falls short, the recycler can use the batch history to investigate and show what changed before the next order.</p>
                  <p>A receipt confirms delivery. To substantiate a recycled content claim, a brand also needs production records showing how much material went into the product. Using solar panel EVA in footwear is still in development.</p>
                  <a href="/easycycle/">Explore EasyCycle →</a>
                </div>
                <Chart id="easycycle" />
              </Extra>
            </section>
          </div>
        </article>
        <NetworkEffect />

        <Chapter id="economics" label="Customer economics" heading="What can a recycler earn per MW?" extras={<CompanyRevenue />}>
          <p>At $10 per panel, a recycler collects about $33,333 in processing fees per MW. Selling finished products adds an estimated $88,373 at June 2026 prices, before costs. Silver alone accounts for about 44% of gross revenue.</p>
          <OperatorEarnings />
          <p>Both examples describe an equipment buyer’s project. Returns depend on finding buyers for the materials and securing enough panels to keep the line running. <a href="#company-revenue">Model PV Circonomy’s revenue ↓</a></p>
          <details>
            <summary>How long could payback take?</summary>
            <small>Equipment investment</small>
            <h3>How throughput affects payback</h3>
            <p>A separate equipment buyer example estimates payback in under two years as a line ramps up to 94 MW annually by year five. The result depends on initial investment and cash flow during ramp-up. Use your site’s volume, costs, and fees to test it.</p>
          </details>
        </Chapter>

        <Chapter id="scale" label="Expansion and use of funds" heading="Why raise capital now?">
          <p className={s.callout}><strong>We’re raising US$10 million to expand our recycling network.</strong> We plan to deploy 10 PV Circulator lines, starting in the United States, Australia, and Japan. At 100 MW per line, the network could recycle 1 GW of retired panels a year.</p>
          <dl className={`hn-metrics ${s.permitTime}`}>
            <div><dt>Estimated time for recycling permit approval</dt><dd>6–12 months</dd></div>
          </dl>
          <p>Most countries require a permit to recycle solar panels. Through strategic partnerships, we plan to supply PV Circulator lines to selected recyclers and help them apply early.</p>
          <ol className={s.growth}>
            <li><strong>Equipment.</strong> Build, ship and commission lines for our partners.</li>
            <li><strong>Material supply.</strong> Buy and test qualifying batches and cover freight before buyers pay us.</li>
            <li><strong>Market expansion.</strong> Develop local manufacturing, recycling and reuse in Australia and a service network in Japan.</li>
          </ol>
          <p>More lines let us pool material to fill larger orders. Repeat orders can improve returns and attract more recyclers to PV Circulator.</p>
          {request}
        </Chapter>

        <Chapter id="mission" label="Leadership team" heading="Who brings the technology to market?">
          <div id="people">
            <dl className={s.leaders}>
              <dt>
                <a href="https://humeco.nutn.edu.tw/teacherfulltime_view.aspx?item=20261013163254647" hrefLang="zh-Hant">
                  <strong>Dr. Yaw-Shyan Fu</strong>
                </a>
              </dt>
              <dd>Founder · Professor at National University of Tainan</dd>
              <dt><strong>Andrew Hung</strong></dt>
              <dd>Co-founder and CEO of TSGC and PV Circonomy</dd>
              <dt><strong>Terry Ko</strong></dt>
              <dd>Chief Operating Officer, TSGC and PV Circonomy</dd>
            </dl>
            <p><strong>Research and engineering in Taiwan.</strong> Researchers at National University of Tainan developed a way to separate bonded panel layers. In 2022 our parent company, TSGC, began turning that research into industrial equipment. PV Circulator received CES Innovation Awards recognition in 2024.</p>
            <p><strong>Operations in California.</strong> Our Menifee team measures how different panel designs affect throughput, glass purity and material quality. Operators share their results with engineers to guide the next equipment tests.</p>
            <p><strong>Commercial partnerships.</strong> We work with local operators on supply agreements and with refiners and manufacturers on the grades and quantities they need.</p>
          </div>
          <a href="/about-us/">Meet PV Circonomy →</a>
        </Chapter>

        <Chapter id="inquiry" label="Investor relations" heading="Request investor materials">
          <p>Tell us which projects, transaction assumptions or funding milestones you’d like to review. You can also request a meeting with our team. We review each inquiry and may ask for a confidentiality agreement before sharing additional information.</p>
          <Inquiry />
        </Chapter>
      </main>
    </div>
  );
}
