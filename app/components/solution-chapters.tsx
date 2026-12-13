import type { ReactNode } from "react";
import Link from "next/link";
import { materials } from "../material-upcycling/materials";
import "./home-narrative.css";

const metrics = [
  ["99.3%", "Recovery rate by weight"],
  [">99%", "Glass purity"],
  ["32.65 m²", "Compact deployable footprint (Basic model body)"],
  ["100+ MW/yr", "Annual capacity*"],
];

export function Arrow() {
  return (
    <svg width="20" height="16" viewBox="0 0 24 20" fill="none" aria-hidden="true">
      <path d="M1 10h21M14 2l8 8-8 8" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

type ChapterProps = { investor?: boolean };

export function Circulator({ investor, children }: ChapterProps & { children?: ReactNode }) {
  const Label = investor ? "small" : "p";
  return (
    <>
      <div className="hn-copy">
        <Label className="hn-eyebrow">PV CIRCULATOR</Label>
        <h2 id="technology-title">{investor ? "How do you separate a panel without crushing the glass?" : "Built for material quality, not just throughput."}</h2>
        <p className="hn-body">{investor ? "After the junction box and frame come off, PV Circulator removes the backsheet, then separates the cells and encapsulant from the glass. The dry process keeps the glass intact and concentrates silver in a small fraction of the original shipment." : "Most recyclers focus only on tipping fees and aluminum frames, shredding the rest of the panel into low-value mixed waste. Yet solar panels are engineered to last over 25 years, meaning their core materials remain virtually as intact at end-of-life as the day they were manufactured. PV Circulator uses automated, layer-by-layer mechanical separation inside a compact 32.65 m² footprint to preserve that value, recovering clean, market-ready fractions at 100+ MW per year right where retired panels accumulate."}</p>
        {investor && <p className="hn-body">Follow a panel through seven Premium stations in operating footage and 3D illustrations. Equipment configurations vary. Sites that remove junction boxes separately can use the Basic line, which has a 351 sq ft footprint. Both configurations need additional space for access, staging, and storage.</p>}
        <div className="hn-links">
          <Link href="/pv-circulator/">Explore PV Circulator <Arrow /></Link>
        </div>
      </div>
      <div className={investor ? undefined : "hn-visual"}>
        {children ?? <img className="hn-process" src="/images/home-circulator.webp" alt="Rollers and milling equipment inside PV Circulator" />}
        <dl className="hn-metrics">
          {metrics.map(([value, label]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        <p className="hn-assumptions"><strong>336,960 panels/yr</strong> at 1 panel/min, &lt;1 kWh/panel</p>
        <p className="hn-assumptions">* Assumes 60 panels/hr, 24 hr/day, 5 days/week, 52 weeks/yr, 90% uptime, and 300 W/panel (336,960 panels/yr ≈ 101 MW/yr).</p>
      </div>
    </>
  );
}

export function Upcycling({ investor }: ChapterProps) {
  const Label = investor ? "small" : "p";
  return (
    <>
      <div className="hn-copy">
        <Label className="hn-eyebrow">MATERIAL UPCYCLING</Label>
        <h2 id="economics-title">{investor ? "What could buyers make with recovered materials?" : "Where recycling turns from a cost center into a materials business."}</h2>
        <p className="hn-body">{investor ? "We are developing glass pozzolan for concrete, silver recovery from cell powder, and recycled EVA foam for footwear. Each application has a different test. Concrete must meet strength requirements, refiners need a consistent grade, and foam must hold up in use. Buyers qualify a material before placing repeat orders." : "Conventional recyclers stop at dismantling and sell contaminated scrap at a discount, leaving recycling dependent on disposal fees. PV Circonomy captures the highest economic value in the chain: because our separation preserves virgin-like purity, we upgrade every fraction into industrial-grade feedstocks, from low-carbon cement pozzolans and high-purity silver to hydrogen byproducts, PCR polymers, EVA foam, and carbon-sequestration silicates. That downstream value is what makes circular solar economically self-sustaining."}</p>
        {investor && (
          <div className="hn-links">
            <Link href="/material-upcycling/">Explore Material Upcycling <Arrow /></Link>
          </div>
        )}
      </div>
      <div className={investor ? undefined : "hn-visual"}>
        <div className="hn-tiles">
          {materials.map(({ title, slug, image }) => (
            <Link key={slug} href={`/material-upcycling/${slug}/`}>
              <img src={`/images/materials/${image}`} alt="" loading="lazy" />
              <span>{title}</span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

export function EasyCycle({ investor }: ChapterProps) {
  const Label = investor ? "small" : "p";
  return (
    <>
      <div className="hn-copy">
        <Label className="hn-eyebrow">EASYCYCLE</Label>
        <h2 id="easycycle-title">{investor ? "A record that follows the material." : "Connecting upstream accountability with downstream material value."}</h2>
        <p className="hn-body">{investor ? "A solar farm owner needs proof of where retired panels went. A manufacturer needs to verify the origin and quality of the material it buys. EasyCycle links collection, processing, and delivery records so both parties can review the same batch history. These records can support audits, environmental reporting, and digital product passports." : "For upstream solar asset owners, recycling is a reputation issue: they need verifiable proof of where end-of-life panels actually go. For downstream industrial buyers, recycled feedstocks only work when origin, purity, and carbon data can be trusted. EasyCycle bridges both sides directly from the machine, turning every processed batch into an auditable digital passport that protects upstream brand credibility while qualifying downstream materials for premium offtake, Scope 3, and EU DPP compliance."}</p>
        <div className="hn-links">
          {!investor && <Link href="/recycling/">Request Recycling Service <Arrow /></Link>}
          <Link href="/easycycle/">Explore EasyCycle <Arrow /></Link>
        </div>
      </div>
      <div className={investor ? undefined : "hn-visual"}>
        <img className="hn-phones" src="/images/easycycle-phones-hd.webp" alt="EasyCycle screens for requesting solar panel recycling, tracing a batch and reviewing its carbon footprint" />
      </div>
    </>
  );
}
