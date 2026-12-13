import type { ReactNode } from "react";
import { PublicHeader } from "../components/public-header";
import "../components/review-home.css";
import { Chart, type ChartId } from "./charts";
import { Inquiry } from "./inquiry";
import { Circulator, Upcycling, EasyCycle } from "../components/solution-chapters";
import s from "./overview.module.css";

const title = "Investors | PV Circonomy";
export const revalidate = 300;
export const metadata = {
  title,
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
            <h1>Every solar panel will retire. We make that the start of what comes next.</h1>
            <p>PV Circonomy turns end-of-life solar panels into resources for the next generation, without environmental impact and with real economic incentive. By solving end-of-life solar's environmental and economic challenges, we remove doubts about renewable sustainability and accelerate the energy transition.</p>
            <div className={s.actions}>{request}</div>
          </div>
          <div><Chart id="overview" /></div>
        </article>

        <article id="notice">
          <div>
            <small>Scope and limitations</small>
            <h2>Important information</h2>
          </div>
          <div>
            <p>This page describes PV Circonomy’s mission, technology and plans. It is for general information only. It is not an offer to sell, or a solicitation of an offer to buy, any security. Revenue, profit and payback examples illustrate potential outcomes for equipment buyers. They do not describe PV Circonomy’s financial results or forecasts.</p>
            <p>Statements about future plans, timing, markets, products and research directions are forward-looking and are subject to risks and uncertainty, including technical, regulatory and market factors. Actual results may differ materially.</p>
            <p>Materials beyond this page are shared on request, after we confirm your organization and, where needed, a confidentiality agreement.</p>
          </div>
        </article>

        <Chapter id="profile" label="The investment case" heading="Tomorrow’s circular materials.">
          <p>Every solar panel installed today is a future source of glass, aluminum, copper, and silver. Over the next 20 years, retired solar farms will become an above-ground industrial reserve. PV Circonomy is building the asset-light gateway that turns those retirements into a recurring, clean material supply chain.</p>
          <p><strong>1. California operations (Proof).</strong> Our Menifee facility operates commercially today, validating processing economics, separation purity, and industrial buyer specifications firsthand.</p>
          <p><strong>2. Global equipment deployment (Scale).</strong> Instead of funding every recycling plant ourselves, we sell modular PV Circulator lines to local recyclers who own the site, permits, and regional panel collection.</p>
          <p><strong>3. Pooled material offtake (Compounding supply).</strong> Each installed line becomes a long-term feedstock node. Pooling qualifying output across sites turns one-time equipment sales into a continuing, institutional-scale supply of clean materials for industrial buyers.</p>
        </Chapter>
        <Chapter id="mission" label="Our mission" heading="A clean beginning deserves a clean ending.">
          <p>Solar is the fastest-growing source of clean power we have. Yet every panel that harvests the sun will one day retire. If the industry cannot handle its own end of life, its promise of clean energy is incomplete.</p>
          <p>A clean ending needs three things: retired panels that are collected, separation that keeps each material clean, and industrial buyers who put those materials back to work. That is the cycle we build.</p>
          <p>Regulation can require recycling. Only economic value sustains it. That is why our mission and our business point the same way.</p>
        </Chapter>
        <Chapter id="opportunity" label="The opportunity" heading="The Inevitable Wave">
          <p>Solar is installed in large cohorts, and those cohorts retire in similar windows. Every year of new installations adds a future year of retirements, so the wave keeps building for decades. Under our planning model, retired panels worldwide add up to <strong>442 million metric tons by 2050.</strong></p>
          <p>In 2050, we project that Australia will retire 84.42 kg of solar panels per person, about five times the U.S. figure of 16.93 kg. We project 12.60 kg per person in Japan, 10.22 kg in China, and 9.06 kg in Taiwan. For comparison, the projected average is 11.43 kg per person across Europe and 4.44 kg worldwide.</p>
          <ul>
            <li><strong>Predictable.</strong> Retirement follows installation, so volumes can be planned years ahead.</li>
            <li><strong>Growing.</strong> Every new installation extends the wave for another generation of panels.</li>
            <li><strong>Under-served.</strong> Today's recycling capacity was built for yesterday's volumes, not the wave ahead.</li>
          </ul>
          <p>The question is not whether solar panels will retire. It is who will build the capacity to process them.</p>
        </Chapter>
        <Chapter id="regulatory-drivers" label="The opportunity" heading="Regulation is turning recycling into infrastructure.">
          <p>Policy across Europe, the United States, Japan, and Australia is shifting solar end-of-life from voluntary waste handling to mandatory circular infrastructure. Over the next five years, compliance moves from basic collection targets to Digital Product Passports, mandatory material traceability, and recycled-content standards.</p>
          <p><strong>Limits on disposal.</strong> Victoria, Australia, bans solar panels from landfill. Where environmental rules restrict treatments that release pollutants, operators need facilities that can safely separate and recover materials.</p>
          <p><strong>Traceability and disclosure.</strong> Recyclers need to record where each batch came from, how they processed it and who received the recovered materials. Producers can use those records to disclose recovery rates and verify recycled content.</p>
          <table className={s.policyShift} aria-label="Current practices and potential policy developments over the next five years">
            <thead><tr><th scope="col">Today</th><th scope="col">Next 5 years</th></tr></thead>
            <tbody>
              <tr><td>WEEE compliance</td><td>Expanded producer responsibility</td></tr>
              <tr><td>Waste treatment &amp; reporting</td><td>Digital product passport</td></tr>
              <tr><td>ESG disclosure</td><td>Mandatory material traceability</td></tr>
              <tr><td>Recycling targets</td><td>Recycled-content requirements</td></tr>
              <tr><td>Carbon reporting</td><td>Circular procurement standards</td></tr>
            </tbody>
          </table>
        </Chapter>
        <Chapter id="recycling-costs" label="The opportunity" heading={<>Why existing models<br />fail to pay for themselves.</>}>
          <p>Conventional recycling spends most of its cost before any material value is realized, then sells what it recovers at a discount. Three gaps keep it a cost center.</p>
          <ul>
            <li><strong>Too far from the panels.</strong> Panels retire everywhere, but recycling plants sit in a few places. Long hauls take a large share of the cost, and plants struggle to stay busy as retirements arrive unevenly by region and year.</li>
            <li><strong>Too little clean output.</strong> Shredding mixes materials together; thermal routes leave a cell laminate that still needs treatment. Much of what comes out goes to further processing or disposal instead of to buyers.</li>
            <li><strong>Too little value kept.</strong> Most recyclers earn only processing fees. Without clean streams or traceable records, the higher-value materials, and the premium that verified origin commands, are captured downstream or lost.</li>
          </ul>
          <p>Recycling will stay a cost center until it is local, clean and traceable. That is what PV Circonomy is built to deliver.</p>
        </Chapter>
        <article id="platform" className={s.platform}>
          <div>
            <small>The platform</small>
            <h2>Three solutions.<br />One circular system.</h2>
            <p>PV Circonomy closes all three gaps with one integrated platform: recycling technology that works close to the panels, upcycling that raises what each material is worth, and traceability that proves where every material came from and where it went.</p>
            <div className={s.solutions}>
              <section>
                <img loading="lazy" src="/images/system-pv-circulator-hd.png" alt="PV Circulator modular panel recycling line" />
                <h3>PV Circulator</h3>
                <p>Modular recycling infrastructure</p>
                <p>Separates panels layer by layer, close to where they retire.</p>
                <ul>
                  <li>No chemicals, heat or process water</li>
                  <li>99.3% recovery by weight, tested by SGS, with under 1 kWh per panel</li>
                  <li>Rated throughput of one panel per minute</li>
                  <li>Modular lines for facility, on-site or near-site deployment</li>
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
                <p>Records origin, process and destination at the machine, so verified materials reach more buyers.</p>
                <ul>
                  <li>Connects origin, recycling process and downstream use</li>
                  <li>Supports ESG reporting, EPR compliance and digital product passports</li>
                  <li>Builds the record base for material trading, certification and financing</li>
                </ul>
              </section>
            </div>
          </div>
        </article>
        <article id="performance" aria-labelledby="technology-title"><Circulator investor /></article>
        <article id="process" aria-labelledby="economics-title"><Upcycling investor /></article>
        <article id="easycycle" aria-labelledby="easycycle-title"><EasyCycle investor /></article>
        <Chapter id="economics" label="Economics" heading="How much revenue can a recycler generate per MW?">
          <p>One megawatt of retired solar capacity represents about 3,333 panels weighing 66.7 metric tons, assuming 300 W and 20 kg per panel.</p>
          <p><strong>Two sources of revenue.</strong> At $10 per panel, recycling fees bring in about $33,333 per MW. Sales of recovered materials add an estimated $88,373. Silver alone accounts for about 44% of total revenue.</p>
          <p>These estimates show gross revenue before operating costs.</p>
          <p><strong>Estimated payback of less than 2 years.</strong> In our reference case, a recycler processes 94 MW a year by year five. The time to recover the initial investment depends on equipment and installation costs, how quickly volume grows, operating costs and material prices.</p>
          <a className={s.action} href="/business-case/">Calculate your business case →</a>
        </Chapter>
        <Chapter id="economic-advantage" label="Economic advantage" heading="How much does the processing fee matter?">
          <p>In this Japanese example, a recycler using PV Circulator earns an estimated ¥11 million per MW before equipment depreciation, even at a processing fee of ¥0/kg. At the same fee, thermal processing earns ¥5.01 million and shredding loses ¥890,000 per MW.</p>
          <p><strong>More room to compete on price.</strong> At a fee of ¥100/kg, modeled profit per MW rises to ¥17.66 million for PV Circulator, compared with ¥11.67 million for thermal processing and ¥5.78 million for shredding.</p>
          <p>The gap stays nearly constant because each method processes the same weight per MW. A recycler with higher material sales and lower handling costs can quote a lower fee while maintaining a profit.</p>
        </Chapter>
        <Chapter id="offtake" label="Offtake" heading="We take the materials recyclers struggle to sell.">
          <p>Recyclers usually have local buyers for junction boxes, cables and aluminum frames. Finding buyers for EVA, backsheets and cell powder is harder.</p>
          <p>Some countries lack facilities that can process these materials. Even where those facilities exist, a single recycler often produces too little of each material to meet a processor’s minimum order.</p>
          <p><strong>One buyer for all three.</strong> PV Circonomy collects qualifying EVA, backsheets and cell powder from every PV Circulator customer in supported markets. We pool each material across sites so processors get the volumes they need and recyclers don’t have to find buyers on their own.</p>
          <details>
            <summary>Offtake terms and eligibility</summary>
            <p>Guaranteed offtake is available with a PV Circulator purchase or a trial-based purchase order. During project review, we confirm site availability and agree on specifications, minimum quantities and pricing. Materials must meet those specifications without secondary treatment. Glass offtake is available only in the United States.</p>
          </details>
        </Chapter>
        <Chapter id="materials" label="Material Upcycling" heading="New uses for recovered materials">
          <p>Three applications are in development. A fourth is in planning.</p>
          <ul>
            <li><b>Glass pozzolan.</b> Recovered glass can replace part of the cement in concrete.</li>
            <li><b>Cell powder.</b> We’re developing acid and alkaline processes to recover silver and produce hydrogen from silicon for on-site fuel cells. The alkaline process also produces sodium silicate.</li>
            <li><b>EVA.</b> We’re developing a way to reverse cross-linking in panel encapsulants and make foam.</li>
            <li><b>Silicates.</b> We plan to explore water treatment and carbon capture using silicates made from recovered glass or silicon.</li>
          </ul>
          <a href="/material-upcycling/">Explore Material Upcycling →</a>
        </Chapter>
        <Chapter id="reef" label="Research outlook" heading="A long-term vision for the Great Barrier Reef">
          <p>Producing hydrogen from silicon powder can yield sodium silicate. Recovered glass can also react with waste sodium hydroxide to produce it. Silicate can buffer pH, supply nutrients for diatoms and react with carbon dioxide to form carbonates.</p>
          <p>We want to explore these effects in contained aquaculture ponds before considering coastal waters. Applying this approach to Australia’s Great Barrier Reef is a long-term idea only. No project, partnership, trial or approval exists today.</p>
        </Chapter>
        <Chapter id="equipment" label="The equipment" heading="PV Circulator">
          <p>PV Circulator separates intact modules layer by layer. The PLUS module handles broken and glass-glass panels.</p>
          <a href="/pv-circulator/">Explore PV Circulator →</a>
        </Chapter>
        <Chapter id="scale" label="Shared economics" heading="Why pooling materials matters">
          <p>A single facility may recover too little EVA, backsheet material or cell powder to supply an industrial buyer. By pooling output from multiple recyclers, we can meet larger orders and spread costs across more panels.</p>
          <p>The key question is whether combining shipments improves the price recyclers receive after freight, sorting and handling. A better net price can support lower fees for panel owners while preserving recycler margins.</p>
        </Chapter>
        <Chapter id="roadmap" label="Operating markets" heading="Where we are going">
          <p><strong>Today.</strong> Our California facility provides DTSC-permitted recycling with online quotes. We accept equipment inquiries and offer a trial-based purchase route in eligible markets.</p>
          <p><strong>2027 · Australia.</strong> We plan to launch recycling and material upcycling services, subject to permits, local partnerships and market conditions.</p>
          <a href="/#operating">View projects by location →</a>
        </Chapter>
        <Chapter id="people" label="Our people" heading="From university research to industrial equipment">
          <p>PV Circonomy grew out of a research team at National University of Tainan. In 2022 the team founded TSGC to turn years of research into PV Circulator.</p>
          <a href="/about-us/">About us →</a>
        </Chapter>
        <Chapter id="principles" label="How we work" heading="What guides our decisions">
          <p>We measure the cost and value of each recovered material, preserve its quality and trace where it goes. We distinguish commercial operations from research still in development.</p>
        </Chapter>
        <Chapter id="uncertainty" label="Investor due diligence" heading="What would demonstrate progress?">
          <ul>
            <li><b>Facility utilization.</b> How many panels actually arrive and run through the line each month?</li>
            <li><b>Equipment adoption.</b> How many inquiries progress to orders and commissioned lines?</li>
            <li><b>Material sales.</b> How much recovered output meets buyer specifications, and what does it earn after logistics?</li>
          </ul>
          <p>Panel supply varies by region and year. Changes in regulation and material prices can affect recycling costs and revenue.</p>
          <p>We will share upcycling results once verified. The reef concept depends on scientific evidence and regulatory approvals we do not yet have.</p>
        </Chapter>
        <Chapter id="definitions" label="Measurement" heading="How we define our numbers">
          <details><summary>Recovery and purity</summary><p>Recovery is the mass recovered divided by the mass of incoming panels. Glass purity describes the recovered glass fraction. The two percentages measure different outcomes.</p></details>
          <details><summary>Throughput and annual capacity</summary><p>{capacity} is a modeled figure. {basis}</p></details>
          <details><summary>Energy use</summary><p>Electricity per panel covers the separation process. It excludes transportation and downstream refining.</p></details>
        </Chapter>
        <Chapter id="inquiry" label="Investor inquiries" heading="Request investor materials">
          <p><strong>What would it take to bring this model to your market?</strong> Tell us about your organization and the region, panel volumes or industrial demand you’re evaluating. We can discuss how local processing and shared material sales could work together.</p>
          <p>We review each request before sharing investor materials. Some documents require a confidentiality agreement.</p>
          <Inquiry />
          <a href="/support/">Prefer to talk first? Contact us →</a>
        </Chapter>
      </main>
    </div>
  );
}
