import type { ReactNode } from "react";
import { PublicHeader } from "../components/public-header";
import "../components/review-home.css";
import { Chart, type ChartId } from "./charts";
import { LineTour } from "./line-tour";
import { Inquiry } from "./inquiry";
import { Circulator, Upcycling, EasyCycle } from "../components/solution-chapters";
import s from "./overview.module.css";

const title = "Investors | PV Circonomy";
export const revalidate = 300;
export const metadata = {
  title,
  icons: { icon: "/images/pv-infinity.svg" },
  description: "Explore the investment case for PV Circonomy, from California recycling operations to equipment sales and markets for recovered materials.",
  alternates: { canonical: "/investor/" },
  openGraph: { title, description: "End-of-life solar panels, turned into resources for what comes next.", url: "/investor/" },
};

const capacity = "336,960 panels per year";
const basis = "One panel per minute, 24 hours a day, five days a week, 52 weeks a year at 90% uptime. At 300 W per panel, that represents about 101 MW of retired capacity per year.";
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
            <h1>Retired solar panels can supply American industry.</h1>
            <p>We recycle panels in California and sell equipment to local recyclers. By collecting materials from multiple sites, we can fill orders too large for any one recycler.</p>
            <div className={s.actions}>{request}<a href="#economics">Explore the economics ↓</a></div>
          </div>
          <div><Chart id="overview" /></div>
        </article>

        <article id="notice">
          <div>
            <small>Important information</small>
            <h2>What’s operating today, and what’s modeled?</h2>
          </div>
          <div>
            <p><strong>In operation.</strong> We process retired panels in Menifee, California. Our facility gives us a place to test how different panels run through the equipment and whether recovered materials meet buyer specifications.</p>
            <p><strong>Illustrative scenarios.</strong> Revenue, earnings, and payback examples describe potential outcomes for equipment buyers. They do not describe PV Circonomy’s financial results or forecasts. We use estimated capacity and material equivalents to illustrate the potential scale of a project.</p>
            <p>This page is for general information only. It is not an offer to sell, or a solicitation of an offer to buy, any security. Forward-looking statements about plans, timing, markets, products, and research involve technical, regulatory, and market risks. Actual results may differ materially.</p>
          </div>
        </article>

        <Chapter id="profile" label="The investment case" heading="One equipment sale can lead to years of material supply.">
          <p>By the end of September 2026, cumulative U.S. solar capacity reached 310 GWdc. The map estimates the gross value of the materials inside those panels. Only a fraction of that installed capacity retires each year.</p>
          <p><strong>Operate in California.</strong> At our Menifee facility, we work with panel owners and test recovered materials against buyer requirements.</p>
          <p><strong>Sell equipment to local operators.</strong> They invest in PV Circulator lines, secure local permits, and arrange panel collection.</p>
          <p><strong>Pool qualifying materials.</strong> An offtake agreement lets us collect material from a line repeatedly. Combining batches across sites can fill orders that one recycler could not supply alone.</p>
        </Chapter>
        <Chapter id="mission" label="Our mission" heading="A clean beginning deserves a clean ending.">
          <p>When a solar farm retires, its owner needs to know where the panels went. The recycler needs buyers for the glass, metals, and polymers after separation.</p>
          <p>We design the recycling process to meet both needs. The owner gets a record of the work, and the recycler can separate materials to a buyer’s specifications.</p>
          <p>That matters as the first large waves of U.S. solar installations approach retirement.</p>
        </Chapter>
        <Chapter id="opportunity" label="The opportunity" heading="U.S. panel retirements could grow ninefold per person.">
          <p>Our model projects that the annual weight of retired panels in the United States will rise from <strong>1.87 kg per person in 2030 to 16.93 kg in 2050</strong>. That’s about 4 to 37 pounds per person each year.</p>
          <p>In 2050, we estimate 84.42 kg per person in Australia, 12.60 kg in Japan, 10.22 kg in China, and 9.06 kg in Taiwan. Europe averages 11.43 kg and the world averages 4.44 kg.</p>
          <p><strong>442 million metric tons by 2050.</strong> That is our cumulative global estimate. For a local recycler, the next question is how many panels nearby owners can deliver each week.</p>
        </Chapter>
        <Chapter id="regulatory-drivers" label="The opportunity" heading="Regulation is turning recycling into infrastructure.">
          <p>U.S. owners must determine how waste rules apply to their panels. California allows qualifying hazardous waste panels to be managed as universal waste. Requirements vary by state and by how the panels are handled.</p>
          <p><strong>Limits on disposal.</strong> Victoria, Australia, bans solar panels from landfills. Restrictions on disposal and polluting treatments increase the need for local alternatives.</p>
          <p><strong>Traceability and disclosure.</strong> Batch records help producers document recovery and recycled content. The trends below include potential changes in Europe and other markets. Timing depends on local and product-specific rules.</p>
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
            <li><strong>Too far from the panels.</strong> Panels retire everywhere, but recycling plants sit in a few places. Long hauls take a large share of the cost, and plants struggle to stay busy as retirements arrive unevenly by region and year.</li>
            <li><strong>Too little clean output.</strong> Shredding mixes materials together. Thermal glass removal leaves a cell laminate that still needs treatment. Much of what comes out goes to further processing or disposal instead of to buyers.</li>
            <li><strong>Too little value kept.</strong> If a buyer cannot verify purity or origin, the recycler may have to sell mixed material at a discount.</li>
          </ul>
          <p>We designed PV Circulator to reduce the cost of processing each panel and concentrate more silver in each pound of recovered material.</p>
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
                <p>Modular recycling infrastructure</p>
                <p>Separates panels layer by layer, close to where they retire.</p>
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
        <article id="process" aria-labelledby="economics-title"><Upcycling investor /></article>
        <article id="easycycle" aria-labelledby="easycycle-title"><EasyCycle investor /></article>
        <Chapter id="economics" label="Economics" heading="How much revenue can a recycler generate per MW?">
          <p><strong>June 2026 · Finished products.</strong> One megawatt of retired capacity represents about 3,333 panels weighing 66.7 metric tons, assuming 300 W and 20 kg (44.1 lb) per panel.</p>
          <p><strong>Two sources of gross revenue.</strong> At an assumed $10 per panel, recycling fees total about $33,333. Selling the modeled products adds $88,373. Silver accounts for about 44% of gross revenue.</p>
          <p>These sales require further processing. A recycler can also sell the cell powder directly, as in the California example that follows.</p>
          <p><strong>Modeled payback under two years.</strong> In a separate equipment buyer scenario, one line processes 94 MW a year by year five. Payback depends on capital costs and cash flow during ramp-up.</p>
          <a className={s.action} href="/business-case/">Calculate your business case →</a>
        </Chapter>
        <Chapter id="economic-advantage" label="Economic advantage" heading="What if the processing fee falls to zero?">
          <p><strong>December 2026 · Direct cell powder sales.</strong> At 50 MW per year, our California model estimates that a PV Circulator operator could earn <strong>$19,768 in EBITDA per MW</strong> from material sales alone. Under the same assumptions, shredding and thermal processing both need a fee to cover operating costs.</p>
          <p>The model estimates $39,149 in material sales and $19,381 in operating costs per MW. Both examples use 1 MW as the basis for comparison. This one uses December prices, sells cell powder directly, and spreads fixed costs over 50 MW a year.</p>
          <p>Try a fee of $0.20 per pound, about $8.82 per panel. Then consider what it takes to find a buyer for every batch.</p>
        </Chapter>
        <Chapter id="offtake" label="Offtake" heading="We take the materials recyclers struggle to sell.">
          <p>Recyclers usually have local buyers for junction boxes, cables, and aluminum frames. Finding buyers for EVA, backsheets, and cell powder is harder.</p>
          <p>Some countries lack facilities that can process these materials. Even where those facilities exist, a single recycler often produces too little of each material to meet a processor’s minimum order.</p>
          <p><strong>One buyer for all three.</strong> PV Circonomy collects qualifying EVA, backsheets, and cell powder from every PV Circulator customer in supported markets. We pool each material across sites so processors get the volumes they need and recyclers don’t have to find buyers on their own.</p>
          <details>
            <summary>Offtake terms and eligibility</summary>
            <p>Guaranteed offtake is available with a PV Circulator purchase or a trial-based purchase order. During project review, we confirm site availability and agree on specifications, minimum quantities, and pricing. Materials must meet those specifications without secondary treatment. Glass offtake is available only in the United States.</p>
          </details>
        </Chapter>
        <Chapter id="aggregation" label="Material aggregation" heading="How many lines can fill one order?">
          <p>Suppose a manufacturer needs 100 metric tons of recycled EVA every month. A line processing 100 MW a year receives about 333 metric tons of EVA in retired panels. After modeled losses, that leaves <strong>21.25 metric tons a month</strong> for the buyer.</p>
          <p>Four lines would fall short. A fifth could supply the balance if all five meet the buyer’s specifications and delivery schedule.</p>
          <p>Change the order size to see when a group of recyclers can meet demand. This example illustrates pooling. Actual orders, yields, and participation vary.</p>
        </Chapter>
        <Chapter id="materials" label="Material value" heading="How much material must a refiner move?">
          <p>Two shipments can contain the same amount of silver and weigh very different amounts. At our reference concentrations, a refiner would need about 1,667 kg of shredded fragments or just 71 kg of separated cell powder for every kilogram of silver present.</p>
          <p><strong>Why concentration matters.</strong> Shipping less material can lower handling costs and reduce the amount a refinery has to process. Actual silver yield depends on the refining process.</p>
          <a href="/material-upcycling/">Explore Material Upcycling →</a>
        </Chapter>
        <Chapter id="traceability" label="Traceability" heading="What could 1 MW of retired panels become?">
          <p>Glass can replace part of the cement in concrete. EVA could become part of a shoe sole. Silver conducts electricity in a smartphone. These comparisons show how much material one project could supply.</p>
          <p><strong>What actually happened?</strong> EasyCycle connects the pickup record to the recycling facility and each material’s destination. Panel owners can document delivery, and buyers can trace a shipment back to the batches it contains.</p>
          <p>Switch to the sample batch record to see what a recycler would document. Confirming a final use or a carbon reduction requires additional evidence from downstream partners.</p>
          <a href="/easycycle/">Explore EasyCycle →</a>
        </Chapter>
        <article id="network" className={s.platform}>
          <div>
            <small>The network</small>
            <h2>What brings a buyer back?</h2>
            <p>A refiner needs to know whether the next shipment will match the first. Follow a batch of cell powder from a solar site to a refiner, then follow the quality records back to the recycler.</p>
            <div className={s.network}>
              {[
                ["Panel owners", "EasyCycle", "les-mees-solar-panels.webp", "Schedule pickup of retired panels", "Site, panel count, and pickup date"],
                ["Local recyclers", "PV Circulator", "circulator-process.jpg", "Separate the cells from the glass", "Batch weight and processing history"],
                ["PV Circonomy", "Offtake", "pvc-material-cells.webp", "Combine powder of the same grade", "Source batches and quality results"],
                ["Industrial buyers", "Silver refining", "materials/05_high_purity_silver_recovery.png", "Test the delivery against the order", "Weight received and assay results"],
              ].map(([who,stage,image,service,record]) =>
                <section key={stage}>
                  <span>{who}</span><h3>{stage}</h3>
                  <img loading="lazy" src={"/images/"+image} alt="" />
                  <div>{service}</div>
                  <div>Record<strong>{record}</strong></div>
                </section>
              )}
            </div>
            <p><strong>← Feedback to the recycler.</strong> In this example, a refiner’s test results help the operator adjust the next batch. Our own silver recovery process is in development.</p>
          </div>
        </article>
        <Chapter id="scale" label="Scalability" heading="How many panels can keep a line busy?">
          <p>We operate our California facility directly. Elsewhere, selling PV Circulator to local operators lets us reach more panel owners without financing each new facility.</p>
          <p><strong>A 100 MW line needs about 6,410 panels a week.</strong> Before investing, an operator can compare the line’s capacity with the retirement schedules of nearby customers. If deliveries are seasonal, storage and shift planning matter as much as rated speed.</p>
          <p>Each additional line can supply our offtake network once the operator agrees to terms and produces material that meets buyer specifications.</p>
          <a href="/business-case/">Model a local recycling project →</a>
        </Chapter>
        <Chapter id="advantage" label="Competitive advantage" heading="A smaller line can open more locations.">
          <p>Floor space, electricity use, and staffing costs help determine which sites can process panels economically. A smaller line can move separation closer to a retiring solar farm.</p>
          <p><strong>Quality across sites.</strong> PV Circulator separates materials layer by layer. Offtake agreements define what a buyer will accept. EasyCycle lets operators trace a quality issue back to the batch that produced it.</p>
          <p>The commercial test is whether buyers accept repeat shipments and recyclers retain more value after freight and handling.</p>
          <details><summary>How to read the equipment figures</summary>
            <p>Recovery measures the share of incoming panel weight recovered. Purity measures the glass content of the separated glass. Electricity use covers separation and excludes transport and downstream refining.</p>
            <p>{capacity} is a modeled capacity. {basis}</p>
          </details>
        </Chapter>
        <Chapter id="roadmap" label="Operations and expansion" heading="Operating in California. Planning for Australia.">
          <p><strong>Menifee, California.</strong> Our commercial facility operates under a California Department of Toxic Substances Control permit. Panel owners can request a quote and plan delivery. We use the facility to evaluate separation quality and buyer requirements.</p>
          <p><strong>Australia in 2027.</strong> We plan to introduce recycling and material upcycling services, subject to permits, local partnerships, and market conditions.</p>
          <p>Equipment inquiries and trial purchases are available in eligible markets. Our <a href="#offtake">offtake network</a> also serves qualified projects in markets where we do not run a recycling plant.</p>
          <a href="/#operating">View projects by location →</a>
        </Chapter>
        <Chapter id="people" label="Team" heading="From university research to the recycling floor.">
          <p>Researchers at National University of Tainan in Taiwan set out to separate tightly bonded layers of solar panels. They founded TSGC to turn that work into industrial equipment.</p>
          <p><strong>Engineering and operations.</strong> Our work in Menifee brings the engineering team closer to the people running the line. When a panel design changes, operators can check how it affects throughput, glass purity, and the batches that buyers accept.</p>
          <a href="/about-us/">Meet PV Circonomy →</a>
        </Chapter>
        <Chapter id="inquiry" label="Investor relations" heading="Request investor materials">
          <p><strong>Which part of the business would you like to evaluate?</strong> Tell us about your organization and your questions on U.S. operations, equipment deployment, or material supply. We review requests individually and may require a confidentiality agreement before sharing additional information.</p>
          <Inquiry />
        </Chapter>
      </main>
    </div>
  );
}
