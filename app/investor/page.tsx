import type { ReactNode } from "react";
import { PublicHeader } from "../components/public-header";
import "../components/review-home.css";
import { Chart, type ChartId } from "./charts";
import { OperatorEarnings } from "./economics";
import { LineTour } from "./line-tour";
import { Inquiry } from "./inquiry";
import { Circulator } from "../components/solution-chapters";
import s from "./overview.module.css";

const title = "Investors | PV Circonomy";
export const revalidate = 300;
export const metadata = {
  title,
  icons: { icon: "/images/pv-infinity.svg" },
  description: "Explore how PV Circonomy is building a global supply chain for materials recovered from solar panels through local recycling, equipment sales, and material offtake.",
  alternates: { canonical: "/investor/" },
  openGraph: { title, description: "End-of-life solar panels, turned into resources for what comes next.", url: "/investor/" },
};

const request = <a className={s.action} href="#inquiry">Request investor materials ↓</a>;

function Chapter({id, label, heading, children}: {
  id:ChartId; label:string; heading:ReactNode; children:ReactNode;
}) {
  return <article id={id}>
    <div><small id={id === "inquiry" ? "closing" : undefined}>{label}</small><h2>{heading}</h2>{children}</div>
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
            <h1>Every solar panel will retire. We make that the start of what comes next.</h1>
            <p>PV Circonomy turns retired solar panels into resources for industry. We recycle panels in California, sell PV Circulator lines to local recyclers, and pool their recovered materials to fill larger orders for manufacturers.</p>
            <div className={s.actions}>{request}</div>
            <details id="notice">
              <summary>Important information</summary>
              <h2>What’s operating today, and what’s modeled?</h2>
              <p><strong>In operation.</strong> We process retired panels in Menifee, California. Our facility gives us a place to test how different panels run through the equipment and whether recovered materials meet buyer specifications.</p>
              <p><strong>Illustrative scenarios.</strong> Revenue, earnings, and payback examples describe potential outcomes for equipment buyers. They do not describe PV Circonomy’s financial results or forecasts. We use estimated capacity and material equivalents to illustrate the potential scale of a project.</p>
              <p>This page is for general information only. It is not an offer to sell, or a solicitation of an offer to buy, any security. Forward-looking statements about plans, timing, markets, products, and research involve technical, regulatory, and market risks. Actual results may differ materially.</p>
            </details>
          </div>
          <div><Chart id="overview" /></div>
        </article>

        <Chapter id="profile" label="The investment case" heading="One equipment sale can lead to years of material supply.">
          <p><strong>The U.S. solar fleet already holds about $32B of materials.</strong> U.S. solar capacity reached 310 GWdc by September 2026. We valued the materials in those panels at November 2026 benchmark prices, before recovery losses and costs.</p>
          <p>Silver and aluminum make up about 80% of that value. Glass accounts for 70% of the weight but about 7% of the value. Only a fraction of the fleet retires each year.</p>
          <p><strong>Operate in California.</strong> At our Menifee facility, we work with panel owners and test recovered materials against buyer requirements.</p>
          <p><strong>Sell equipment to local operators.</strong> They invest in PV Circulator lines, secure local permits, and arrange panel collection.</p>
          <p><strong>Pool qualifying materials.</strong> An offtake agreement lets us collect material from a line repeatedly. Combining batches across sites can fill orders that one recycler could not supply alone.</p>
        </Chapter>
        <Chapter id="mission" label="Our mission" heading="A clean beginning deserves a clean ending.">
          <p>When a solar farm retires, its owner needs to know where the panels went. The recycler needs buyers for the glass, metals, and polymers after separation.</p>
          <p>We design the recycling process to meet both needs. The owner gets a record of the work, and the recycler can separate materials to a buyer’s specifications.</p>
          <p>As solar farms around the world reach retirement, each region will need enough recycling capacity to handle its panels.</p>
        </Chapter>
        <Chapter id="opportunity" label="The opportunity" heading="The Inevitable Wave">
          <p>Our model projects that retired solar panels will total <strong>442 million metric tons worldwide by 2050.</strong> Panels installed together often retire around the same time. Installation records can help recyclers plan where and when to add capacity.</p>
          <p>We expect the annual weight of retired panels to rise globally from <strong>0.67 kg per person in 2030 to 4.44 kg in 2050.</strong> Over the same period, the U.S. figure could rise ninefold, from 1.87 to 16.93 kg per person (about 4 to 37 pounds).</p>
          <p>Australia leads the markets shown, with a projected 84.42 kg per person in 2050, nearly five times the U.S. estimate. We project 12.60 kg in Japan, 11.43 kg in Europe, 10.22 kg in China, and 9.06 kg in Taiwan.</p>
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
        <article id="platform" className={s.platform}>
          <div>
            <small>The platform</small>
            <h2>Three solutions.<br />One circular system.</h2>
            <p>PV Circonomy closes all three gaps with one integrated platform. PV Circulator operates close to the panels, Material Upcycling develops higher-value uses for recovered materials, and EasyCycle records where each batch came from and where it went.</p>
            <div className={s.solutions}>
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
                <p>From liability to asset</p>
                <p>Turns clean recovered streams into higher-value products. In development.</p>
                <ul>
                  <li>Glass → pozzolan, replacing part of the cement in concrete</li>
                  <li>EVA → recycled polymers for footwear and consumer products</li>
                  <li>Silicon → hydrogen and sodium silicate</li>
                </ul>
              </section>
              <section>
                <img loading="lazy" src="/images/system-easycycle-hd.png" alt="EasyCycle recycling passport showing recovery, energy use and emissions records" />
                <h3>EasyCycle</h3>
                <p>Digital traceability</p>
                <p>Records origin, process, and destination at the machine, so verified materials reach more buyers.</p>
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
          <p>About 3,333 panels rated at 300 watts each contain enough glass, EVA, and silver to supply very different industries.</p>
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
        <Chapter id="economics" label="Economics" heading="What can a recycler earn per MW?">
          <p>At $10 per panel, a recycler collects about $33,333 in processing fees per MW. Selling finished products adds an estimated $88,373 at June 2026 prices, before costs. Silver alone accounts for about 44% of gross revenue.</p>
          <OperatorEarnings />
          <p>Both examples describe an equipment buyer’s project. Returns depend on finding buyers for the materials and securing enough panels to keep the line running.</p>
          <details>
            <summary>How long could payback take?</summary>
            <p>A separate equipment buyer example estimates payback in under two years as a line ramps up to 94 MW annually by year five. The result depends on initial investment and cash flow during ramp-up. Use your site’s volume, costs, and fees to test it.</p>
          </details>
        </Chapter>
        <Chapter id="offtake" label="Offtake" heading="How can a small recycler fill a large order?">
          <p><strong>No local processor.</strong> Recyclers often have nearby buyers for junction boxes, cables, and aluminum frames. In some markets, no one nearby can process EVA, backsheets, or cell powder.</p>
          <p><strong>Too little volume.</strong> Even when a buyer is available, one recycler may need months to meet a manufacturer’s minimum order. Small shipments can cost more per ton, and waiting for a full load ties up space and cash.</p>
          <p><strong>PV Circonomy takes all three.</strong> In supported markets, we collect qualifying EVA, backsheets, and cell powder from PV Circulator customers and pool batches of each material by grade.</p>
          <details>
            <summary>Offtake terms and eligible markets</summary>
            <p>Guaranteed offtake is available with a PV Circulator purchase or a trial-based purchase order. During project review, we confirm site availability and agree on specifications, minimum quantities, and pricing. Materials must meet those specifications without secondary treatment.</p>
            <p>We support qualifying projects in the United States, Australia, the European Union, the United Kingdom, Canada, and Japan. Glass offtake is available only in the United States.</p>
          </details>
        </Chapter>
        <Chapter id="scale" label="Local deployment" heading="Panels retire in waves. PV Circulator can move with them.">
          <p>A distribution feeder is a local power line with a limit on how much solar generation it can accept. Projects on the same feeder often go up together. When owners upgrade those sites, thousands of panels can come down at once.</p>
          <p><strong>What happens after the rush?</strong> In our example, the next major replacement on that feeder could be 15–20 years away. A fixed plant built for the peak may sit idle or pay to bring in panels from farther away.</p>
          <p><strong>One line can serve multiple sites.</strong> Recyclers can deploy modular PV Circulator lines at or near each project, then move them by trailer to the next site. Scheduling projects back to back can keep equipment working and reduce hauling costs.</p>
          <a href="/business-case/?market=US">Model a local recycling project →</a>
        </Chapter>
        <Chapter id="sourcing" label="Panel supply" heading="Where will the next panels come from?">
          <p><strong>Work with owners before removal.</strong> Solar farm owners and the contractors who upgrade their sites know which panels are coming down next. In California, we can quote a project while they plan the work.</p>
          <p><strong>Confirm one batch at a time.</strong> We review the site, panel count, and condition with the customer, then agree on quantities and pickup or delivery dates. A local recycler can combine confirmed batches from several sites to plan the next deployment.</p>
          <p><strong>Earn the next project.</strong> An EasyCycle recycling passport documents what happened to each batch. Owners can use it to close out the job and bring the same reporting process to their next site.</p>
          <a href="/recycling/#delivery">See how delivery scheduling works →</a>
        </Chapter>
        <Chapter id="network" label="The total solution" heading="We bring a complete recycling system to local partners.">
          <p>PV Circonomy builds recycling equipment and operates a recycling facility in California. We bring that experience to local partners, from arranging the first collection to finding buyers for recovered materials.</p>
          <p><strong>The local operator</strong> secures permits, works with panel owners, and runs PV Circulator. EasyCycle gives the operator a record of each batch to share with customers.</p>
          <p><strong>Our work continues after installation.</strong> We pool qualifying materials through offtake agreements so that manufacturers can buy from multiple sites through one supplier. Each new line can expand our supply without requiring us to build another plant.</p>
        </Chapter>
        <Chapter id="roadmap" label="Operations and expansion" heading="Operating in California. Planning for Australia.">
          <p><strong>In operation.</strong> We process retired panels at our commercial facility in Menifee under a California Department of Toxic Substances Control permit. Operators can test the quality of recovered materials against buyer specifications.</p>
          <p><strong>Next market.</strong> We plan to introduce recycling and material upcycling services in Australia in 2027, subject to permits, local partnerships, and market conditions.</p>
          <p>In other markets, local partners can explore equipment purchases and <a href="#offtake">material offtake</a> independently of a company-operated plant.</p>
          <a href="/#operating">View projects by location →</a>
        </Chapter>
        <Chapter id="people" label="Team" heading="From university research to the recycling floor.">
          <p>Researchers at National University of Tainan in Taiwan set out to separate panel layers designed to stay bonded for decades. Their work led to PV Circulator.</p>
          <p><strong>Engineering meets operations in Menifee.</strong> When operators encounter a new panel design, they can check how it affects line speed, glass purity, and the quality of the material a buyer receives. Those results guide the engineering team’s next tests.</p>
          <div className={s.actions}>{request}<a href="/about-us/">Meet PV Circonomy →</a></div>
        </Chapter>
        <Chapter id="inquiry" label="Investor relations" heading="Request investor materials">
          <p>Tell us what you want to evaluate about our U.S. operations, equipment deployment, or material supply. We review each request and may ask for a confidentiality agreement before sharing additional information.</p>
          <Inquiry />
        </Chapter>
      </main>
    </div>
  );
}
