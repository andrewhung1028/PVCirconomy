import type { ReactNode } from "react";
import { PublicHeader } from "../components/public-header";
import "../components/review-home.css";
import { Chart, type ChartId } from "./charts";
import { OperatorEarnings } from "./economics";
import { LineTour } from "./line-tour";
import { FeederWaves } from "./supply";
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

function Chapter({id, label, heading, children}: {
  id:ChartId; label:string; heading:ReactNode; children:ReactNode;
}) {
  const previousAnchor: Partial<Record<ChartId, string>> = { inquiry: "closing", scale: "network" };
  return <article id={id}>
    <div><small id={previousAnchor[id]}>{label}</small><h2>{heading}</h2>{children}</div>
    <div><Chart id={id} /></div>
  </article>;
}

export default function InvestorPage() {
  return (
    <div className={`pv-review pv-light-nav os-typography ${s.page}`}>
      <PublicHeader solid />
      <main className={s.brief}>
        <article id="overview" className={s.hero}>
          <div>
            <small>Investors</small>
            <h1>One equipment sale can lead to years of material supply.</h1>
            <p>PV Circonomy sells PV Circulator equipment to local recyclers and secures access to qualifying recovered materials through offtake agreements.</p>
            <p>As more lines enter operation, we can combine materials from several sites to fill larger orders more frequently.</p>
            <p><strong>We’re raising US$10 million</strong> to accelerate deployment and expand our material recovery network.</p>
            <div className={s.actions}>{request}</div>
            <details id="notice">
              <summary>Important information</summary>
              <h2>What’s operating today, and what’s modeled?</h2>
              <p><strong>In operation.</strong> We process retired panels in Menifee, California. Our facility gives us a place to test how different panels run through the equipment and whether recovered materials meet buyer specifications.</p>
              <p><strong>Illustrative scenarios.</strong> The recycler examples describe potential outcomes for equipment buyers. The cell powder example explains how a material transaction could generate gross profit. The ten-line scenario illustrates equipment sales and the gross value of materials before costs. These examples do not forecast PV Circonomy’s revenue or earnings.</p>
              <p>This page is for general information only. It is not an offer to sell, or a solicitation of an offer to buy, any security. Forward-looking statements about plans, timing, markets, products, and research involve technical, regulatory, and market risks. Actual results may differ materially.</p>
            </details>
          </div>
          <div><Chart id="overview" /></div>
        </article>

        <Chapter id="profile" label="The investment case" heading="How does PV Circonomy make money?">
          <p><strong>Recycling services.</strong> Solar farm owners pay us to recycle retired panels at our California facility. We can also sell materials recovered from those panels.</p>
          <p><strong>Equipment sales.</strong> Local recyclers buy PV Circulator lines from us. They arrange collection, secure local permits and earn the processing fees at their own sites.</p>
          <p><strong>Material offtake and upcycling.</strong> Under agreed terms, we buy qualifying materials from operators and combine batches by grade. Selling to industrial buyers can generate repeat business as they place new orders.</p>
          <a href="#offtake">Follow a cell powder transaction →</a>
        </Chapter>
        <Chapter id="roadmap" label="Operations and expansion" heading="Where is PV Circulator operating today?">
          <p><strong>California and Taiwan.</strong> PV Circulator lines are operating in both markets. At our commercial facility in Menifee, California, we process retired panels under a California Department of Toxic Substances Control permit and test materials against buyer specifications.</p>
          <p><strong>Texas.</strong> A customer has ordered a line for its own operation. We expect to ship it in the second quarter of 2027.</p>
          <p><strong>Australia.</strong> Two federal programs have recognized our technology. We’re working toward a joint venture with a university, a distribution partner and a manufacturer. The 2027 launch depends on permits and local partnerships.</p>
          <p>Local operators can purchase equipment and arrange <a href="#offtake">material offtake</a> without waiting for us to build our own plant in their region.</p>
          <a href="/#operating">View projects by location →</a>
        </Chapter>
        <Chapter id="opportunity" label="Market opportunity" heading="How much material will become available?">
          <p><strong>The U.S. solar fleet already holds about $32B of materials.</strong> U.S. solar capacity reached 310 GWdc by September 2026. We valued the materials in those panels at November 2026 benchmark prices, before recovery losses and costs.</p>
          <p>Silver and aluminum make up about 80% of that value. Glass accounts for 70% of the weight but about 7% of the value. Only a fraction of the fleet retires each year.</p>
          <p>Our model projects that retired solar panels will total <strong>442 million metric tons worldwide by 2050.</strong> Panels installed together often retire around the same time. Installation records can help recyclers plan where and when to add capacity.</p>
          <p>We expect the annual weight of retired panels to rise globally from <strong>0.67 kg per person in 2030 to 4.44 kg in 2050.</strong> Over the same period, the U.S. figure could rise ninefold, from 1.87 to 16.93 kg per person (about 4 to 37 pounds).</p>
          <details>
            <summary>How do retirements vary by market?</summary>
            <p>Australia leads the markets shown, with a projected 84.42 kg per person in 2050, nearly five times the U.S. estimate. We project 12.60 kg in Japan, 11.43 kg in Europe, 10.22 kg in China, and 9.06 kg in Taiwan.</p>
          </details>
        </Chapter>
        <Chapter id="regulatory-drivers" label="The opportunity" heading="Regulation is turning recycling into infrastructure.">
          <p>U.S. owners must determine how waste rules apply to their panels. California allows qualifying hazardous waste panels to be managed as universal waste. Requirements vary by state and by how the panels are handled.</p>
          <p><strong>Limits on disposal.</strong> Victoria, Australia, bans solar panels from landfills. Restrictions on disposal and polluting treatments increase the need for local alternatives.</p>
          <p><strong>Traceability and disclosure.</strong> Batch records help producers document recovery and recycled content. The outlook below includes possible changes in Europe and other markets. Timing depends on local rules.</p>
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
        </Chapter>
        <Chapter id="recycling-costs" label="The opportunity" heading="Why do recyclers struggle to cover costs?">
          <p>A recycler pays for transportation and processing before a buyer pays for any material. Three problems can leave the operator dependent on processing fees.</p>
          <ul>
            <li><strong>Too far from the panels.</strong> Panels retire everywhere, but recycling plants sit in a few places. Long hauls can take a large share of the cost, and plants struggle to stay busy as retirements arrive unevenly by region and year.</li>
            <li><strong>Too little clean output.</strong> Shredding mixes materials together. Thermal glass removal leaves a cell laminate that still needs treatment. Much of what comes out goes to further processing or disposal instead of to buyers.</li>
            <li><strong>Too little value kept.</strong> If a buyer cannot verify purity or origin, the recycler may have to sell mixed material at a discount.</li>
          </ul>
          <p>Local processing can cut freight costs. Clean separation and a record of origin help recyclers reach buyers who pay for quality.</p>
        </Chapter>
        <article id="platform" className={platform.platform}>
          <div className={platform.content}>
            <small>The platform</small>
            <h2>Three solutions.<br />One circular system.</h2>
            <p>PV Circonomy closes all three gaps with one integrated platform. PV Circulator operates close to the panels, Material Upcycling develops higher-value uses for recovered materials, and EasyCycle records where each batch came from and where it went.</p>
            <div className={`${platform.columns} ${s.solutions}`}>
              <section>
                <img loading="lazy" src="/images/system-pv-circulator-hd.png" alt="PV Circulator modular panel recycling line" />
                <h3>PV Circulator</h3>
                <p>Modular recycling infrastructure | Separates panels layer by layer, close to where they retire.</p>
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
                <p>From liability to asset | Turns clean recovered streams into higher-value products. In development.</p>
                <ul>
                  <li>Glass → pozzolan, replacing part of the cement in concrete</li>
                  <li>EVA → recycled polymers for footwear and consumer products</li>
                  <li>Silicon → hydrogen and sodium silicate</li>
                </ul>
              </section>
              <section>
                <img loading="lazy" src="/images/system-easycycle-hd.png" alt="EasyCycle recycling passport showing recovery, energy use and emissions records" />
                <h3>EasyCycle</h3>
                <p>Digital traceability | Records origin, process, and destination at the machine, so verified materials reach more buyers.</p>
                <ul>
                  <li>Connects origin, recycling process, and downstream use</li>
                  <li>Supports ESG reporting, EPR compliance, and digital product passports</li>
                  <li>Builds the record base for material trading, certification, and financing</li>
                </ul>
              </section>
            </div>
          </div>
        </article>
        <article id="performance" aria-labelledby="technology-title"><Circulator investor><LineTour /></Circulator></article>
        <Chapter id="process" label="Material upcycling" heading="What could 1 MW of retired panels become?">
          <p>Recyclers can usually sell junction boxes, cables, and aluminum frames locally. Finding buyers for glass, cell powder, and plastics is harder. In eligible markets, PV Circonomy coordinates every step from collection and processing to the final sale.</p>
          <p><strong>Each buyer has a different test.</strong> A concrete producer tests strength when glass replaces part of the cement. A footwear manufacturer tests how well recycled foam holds up. A refiner measures how much silver the cell powder contains.</p>
          <p>These applications are in development. The examples show how far the recovered materials could go if they meet buyer specifications.</p>
          <a href="/material-upcycling/">Explore Material Upcycling →</a>
        </Chapter>
        <Chapter id="easycycle" label="EasyCycle" heading="What can a recycling record prove?">
          <p>EasyCycle links each pickup to the materials a recycler ships. When PV Circonomy combines batches from several recyclers to fill a larger order, buyers can still trace each batch back to its source.</p>
          <p><strong>Why order again?</strong> A buyer can compare quality across deliveries. If a shipment falls short, the recycler can use the batch history to investigate and show what changed before the next order.</p>
          <p>A receipt confirms delivery. To substantiate a recycled content claim, a brand also needs production records showing how much material went into the product. Using solar panel EVA in footwear is still in development.</p>
          <a href="/easycycle/">Explore EasyCycle →</a>
        </Chapter>
        <Chapter id="economics" label="Equipment buyer economics" heading="What can a recycler earn per MW?">
          <p>At $10 per panel, a recycler collects about $33,333 in processing fees per MW. Selling finished products adds an estimated $88,373 at June 2026 prices, before costs. Silver alone accounts for about 44% of gross revenue.</p>
          <OperatorEarnings />
          <p>Both examples describe an equipment buyer’s project. Returns depend on finding buyers for the materials and securing enough panels to keep the line running. <a href="#offtake">What does PV Circonomy earn?</a></p>
          <details>
            <summary>How long could payback take?</summary>
            <p>A separate equipment buyer example estimates payback in under two years as a line ramps up to 94 MW annually by year five. The result depends on initial investment and cash flow during ramp-up. Use your site’s volume, costs, and fees to test it.</p>
          </details>
        </Chapter>
        <Chapter id="offtake" label="PV Circonomy economics" heading="What can PV Circonomy earn after a line is sold?">
          <p><strong>Consider a shipment of cell powder.</strong> A local recycler buys a PV Circulator line and starts recovering silver-bearing powder. Under an offtake agreement, we pay the operator for batches that meet the agreed grade and quantity.</p>
          <p>It could take one site months to fill a refiner’s order. We can combine qualifying batches from several operators and sell the shipment to the refiner. EasyCycle links the silver test results to the batches in that shipment.</p>
          <p><strong>The refiner can order again.</strong> Each sale can generate gross profit if the price covers what we paid for the powder and the direct costs of testing, processing and delivery.</p>
          <details>
            <summary>Offtake terms and eligible markets</summary>
            <p>Local buyers often take aluminum frames, cables and junction boxes. We arrange offtake for qualifying EVA, backsheets and cell powder, plus glass in the U.S.</p>
            <p>Guaranteed offtake is available with a PV Circulator purchase or a trial-based purchase order. During project review, we confirm site availability and agree on specifications, minimum quantities, and pricing. Materials must meet those specifications without secondary treatment.</p>
            <p>We support qualifying projects in the United States, Australia, the European Union, the United Kingdom, Canada, and Japan. Glass offtake is available only in the United States.</p>
          </details>
        </Chapter>
        <Chapter id="deployable" label="Deployable" heading="What if the next wave of retirements is miles away?">
          <p>The California Solar Initiative launched in 2007. Imagine several solar farms built around that time along one local power line, or distribution feeder. When owners replace their panels, thousands can retire at once.</p>
          <FeederWaves />
          <p><strong>What happens after the rush?</strong> In <a href="https://www.linkedin.com/feed/update/urn:li:activity:7536988144127168512/">our California example</a>, owners replace panels on the same feeder in 2027 and again in 2047. During that 20-year gap, a fixed plant could sit idle or pay to haul panels from farther away.</p>
          <p><strong>Move the line to the next project.</strong> Recyclers can set up PV Circulator at or near each site. That can shorten the trip for thousands of panels and keep one line working across several projects.</p>
          <a href="/business-case/?market=US">Model a local recycling project →</a>
        </Chapter>
        <Chapter id="feedstock" label="Feedstock" heading="How do we keep panels coming in?">
          <p>Recycling capacity is only as good as its pipeline. Lower costs and documented emissions reductions give owners a reason to choose us.</p>
          <ol className={s.referrals}>
            <li><strong>Give owners the carbon result.</strong> Each panel’s EasyCycle passport shows how much less CO₂e the recycling process emits compared with other methods. Owners can share these estimates in ESG reports alongside their Scope 3 figures.</li>
            <li><strong>Lower the cost of retirement.</strong> Recovering higher-value materials helps recyclers keep fees down. A nearby recycler and a clear price per pound help owners avoid extra hauling costs and high, opaque processing fees.</li>
            <li><strong>Route panels to our recyclers.</strong> Owners contact PV Circonomy once. We refer each project to the nearest PV Circulator operator, helping recyclers keep their lines full.</li>
          </ol>
          <a className={s.action} href="/recycling/#pricing">Retiring panels? Get a quote →</a>
        </Chapter>
        <Chapter id="scale" label="Scale" heading="Why raise capital now?">
          <p className={s.funding}><strong>We’re raising US$10 million to expand our recycling network.</strong> We plan to deploy 10 PV Circulator lines, starting in the United States, Australia, and Japan. At 100 MW per line, the network could recycle 1 GW of retired panels a year.</p>
          <p>PV Circulator is already operating in California and Taiwan. With support from the Australian government, PV Circulator will begin recycling panels in Australia in 2027.</p>
          <p>It takes time to install a line and qualify its materials with buyers. Raising capital now lets us do both in parallel as we expand into new markets.</p>
          <ol className={s.growth}>
            <li><strong>Deploy equipment.</strong> Accelerate manufacturing, delivery and commissioning so local operators can start processing panels sooner.</li>
            <li><strong>Build the material network.</strong> Arrange collection, agree on quality standards and combine batches to meet buyers’ minimum orders.</li>
            <li><strong>Turn first shipments into repeat orders.</strong> Track which lines enter service, which batches buyers accept and how often they reorder.</li>
          </ol>
          {request}
        </Chapter>
        <Chapter id="mission" label="Our team and mission" heading="A clean beginning deserves a clean ending.">
          <p>When a solar farm retires, the owner needs to know where its panels went. The recycler needs buyers for the recovered materials. Those two needs guide how we design and test our equipment.</p>
          <div id="people">
            <p>Researchers at National University of Tainan in Taiwan developed a way to separate bonded panel layers. In 2022, our parent company, TSGC, began turning that research into industrial equipment. PV Circulator received CES Innovation Awards recognition in 2024.</p>
            <p>Today, operators in Menifee test how new panel designs affect line speed, glass purity and material quality. Their findings guide our engineers’ next tests.</p>
          </div>
          <a href="/about-us/">Meet PV Circonomy →</a>
        </Chapter>
        <Chapter id="inquiry" label="Investor relations" heading="Request investor materials">
          <p>Tell us what you want to evaluate about our U.S. operations, equipment deployment, or material supply. We review each request and may ask for a confidentiality agreement before sharing additional information.</p>
          <Inquiry />
        </Chapter>
      </main>
    </div>
  );
}
