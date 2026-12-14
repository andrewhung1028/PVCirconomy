import Link from "next/link";
import { useState, type ReactNode } from "react";
import { NetworkGrowth, OfftakeMaterials } from "./material-network";
import type { PublicSolutionMarket } from "../../lib/our-solution/market";
import s from "./solution-story.module.css";

export function StoryLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link className={s.link} href={href}>{children}<span aria-hidden="true">→</span></Link>;
}

export function Chapter({ id, label, title, children, visual, extras, gray }: {
  id: string;
  label: string;
  title: string;
  children: ReactNode;
  visual: ReactNode;
  extras?: ReactNode;
  gray?: boolean;
}) {
  return (
    <section id={id} aria-labelledby={id + "-title"} className={`pv-screen ${s.chapter} ${gray ? s.gray : ""}`}>
      <div className={s.spread}>
        <div className={s.copy}>
          <div className={s.label}>{label}</div>
          <h2 id={id + "-title"}>{title}</h2>
          {children}
        </div>
        <div className={s.visual}>{visual}</div>
      </div>
      {extras}
    </section>
  );
}

export function Supplement({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className={s.supplement}>
      <summary>{title}</summary>
      {children}
    </details>
  );
}

type Role = "owner" | "recycler" | "materials" | "partner" | "investor" | "offtake";

export function solutionActions(market: PublicSolutionMarket, calculatorHref: string) {
  const inquiry = (topic: string) => `/solutions/inquiry/?topic=${topic}&market=${market}`;
  return {
    owner: market === "US"
      ? { label: "Get a recycling quote", href: "/recycling/#pricing" }
      : { label: "Ask about local recycling", href: inquiry("recycling") },
    recycler: { label: "Calculate your business case", href: calculatorHref },
    materials: { label: "Discuss material sourcing", href: inquiry("materials") },
    partner: { label: "Discuss local deployment", href: inquiry("deployment") },
    offtake: { label: "Discuss material offtake", href: `/support/?market=${market}&topic=offtake#contact` },
    investor: { label: "Explore the investment opportunity", href: "/investor/" },
  } satisfies Record<Role, { label: string; href: string }>;
}

type Actions = ReturnType<typeof solutionActions>;

export function Retirement({ children }: { children: ReactNode }) {
  return (
    <Chapter id="wave" label="Panel retirement" title="What happens when a solar panel retires?"
      visual={<img className={s.photo} src="/images/easycycle-retired-panels.webp" alt="Retired solar panels stacked for recycling" loading="lazy" />}
      extras={children}>
      <p>A solar farm replaces its panels. The owner needs a recycler nearby and a record of what happened to every shipment.</p>
      <p>The recycler can sell the aluminum frames locally. Finding buyers for the glass, plastics and cell powder can take longer.</p>
      <p>A manufacturer may want those materials, but needs enough of the right grade to keep a production line running.</p>
      <p><strong>How can one recycling project meet all three needs?</strong></p>
      <a className={s.link} href="#stakes">See who benefits <span aria-hidden="true">↓</span></a>
    </Chapter>
  );
}

const roles = [
  {
    id: "owner", label: "Solar farm owners", photo: "les-mees-solar-panels.webp",
    title: "Turn a recycling expense into a measurable return.",
    body: "A shorter haul can lower your recycling bill. EasyCycle helps you show the public where your panels went and report estimated emissions savings. If a carbon program verifies those savings and issues credits you can sell, the proceeds could offset part of the bill.",
  },
  {
    id: "recycler", label: "Recyclers", photo: "easycycle-menifee.webp",
    title: "Earn more from every panel you process.",
    body: "PV Circulator separates materials by layer to preserve their quality. Under agreed terms, we buy qualifying cell powder and take EVA and backsheets at no disposal charge. That gives you another source of income and fewer materials to dispose of.",
  },
  {
    id: "materials", label: "Material users", photo: "materials/03_low_carbon_cement_concrete.png",
    title: "Give customers a reason to choose your brand.",
    body: "Show customers which parts of your product came from retired solar panels. Combine EasyCycle’s batch history with your production records to document the origin and quantity of recycled material you used.",
  },
  {
    id: "partner", label: "Governments and communities", photo: "pv-circulator-feeders.webp",
    title: "Build a responsible local recycling industry.",
    body: "Nearby facilities can cut truck journeys and give local businesses a role in recovering materials. Public authorities can use shipment records to check where panels went, how much material was recovered and who received it.",
  },
] as const;

export function Benefits({ actions }: { actions: Actions }) {
  const [selected, select] = useState<(typeof roles)[number]>(roles[0]);
  const action = actions[selected.id];
  return (
    <Chapter id="stakes" label="Shared benefits" title="Who benefits from better recycling?" gray
      visual={<div id="role-benefit" aria-live="polite" className={s.benefit}>
        <img className={s.photo} src={"/images/" + selected.photo} alt="" loading="lazy" />
        <h3>{selected.title}</h3>
        <p>{selected.body}</p>
        <StoryLink href={action.href}>{action.label}</StoryLink>
      </div>}>
      <div className={s.roles} role="group" aria-label="Choose your role">
        {roles.map(role => (
          <button key={role.id} type="button" aria-controls="role-benefit" aria-pressed={selected.id === role.id}
            onClick={() => select(role)}>{role.label}<span aria-hidden="true">→</span></button>
        ))}
      </div>
    </Chapter>
  );
}

export function LocalRecycling({ action, children }: { action: Actions["owner"]; children: ReactNode }) {
  return (
    <Chapter id="owners" label="For panel owners" title="Bring recycling closer to where panels retire." gray
      visual={<img className={s.photo} src="/images/pvc-deploy-onsite.webp" alt="An on-site PV Circulator installation at a solar farm" loading="lazy" />}
      extras={children}>
      <p>Glass makes up most of a solar panel’s weight. Shipping thousands of intact panels to a distant plant can add a substantial cost to a retirement project.</p>
      <p>A local recycler can bring a compact PV Circulator line to a suitable site or operate nearby. Shorter trips can reduce freight costs, and selling recovered materials can help keep processing fees down.</p>
      <p>Share your site location, panel count and pickup schedule to assess the options for your project.</p>
      <StoryLink href={action.href}>{action.label}</StoryLink>
    </Chapter>
  );
}

export function Offtake({ actions, productHref, children }: { actions: Actions; productHref: string; children: ReactNode }) {
  return (
    <Chapter id="offtake" label="For recyclers" title="Who buys the recovered materials?"
      visual={<OfftakeMaterials />} extras={children}>
      <p>It can take one recycler months to accumulate enough material to fulfill a refiner’s request. In the meantime, unsold batches tie up cash and storage space.</p>
      <p>Under material offtake agreements, PV Circonomy buys qualifying cell powder and arranges collection of EVA and backsheets. We pool batches of the same grade from multiple sites to reach the volumes needed for industrial-scale processing.</p>
      <p>Recyclers gain access to buyers. Refiners and manufacturers get a more dependable supply of recovered materials.</p>
      <div className={s.links}>
        <StoryLink href={productHref + "#business-model"}>Review offtake terms</StoryLink>
        <StoryLink href={actions.offtake.href}>{actions.offtake.label}</StoryLink>
      </div>
    </Chapter>
  );
}

const applications = [
  ["Glass", "Glass pozzolan for concrete", "A concrete producer tests strength before replacing part of the cement with ground glass.", "glass-pozzolan", "materials/02_glass_pozzolan_application.png"],
  ["Silicon", "Metallurgical-grade silicon for aluminum alloys", "Once silicon recovered from cell powder meets a producer’s purity requirements, it can be added to molten aluminum.", "recovered-cell-powder", "materials/04_recovered_cell_powder.png", "#silicon"],
  ["Cell powder", "Silver for refiners", "A refiner tests the silver content of each shipment to determine its value.", "recovered-cell-powder", "materials/05_high_purity_silver_recovery.png"],
  ["EVA", "Foam for footwear", "A footwear manufacturer tests how well recycled foam stands up to repeated use.", "de-crosslinked-eva-foam", "easycycle-footwear.webp"],
] as const;

export function Applications({ action, children }: { action: Actions["materials"]; children: ReactNode }) {
  return (
    <Chapter id="materials" label="For material users" title="Give recovered materials a second market." gray
      visual={<div className={s.applications}>
        {applications.map(([material, title, description, slug, image, anchor = ""]) => (
          <Link key={material} href={`/material-upcycling/${slug}/${anchor}`}>
            <img src={"/images/" + image} alt="" loading="lazy" />
            <div><small>{material}</small><h3>{title}</h3><p>{description}</p></div>
            <span aria-hidden="true">→</span>
          </Link>
        ))}
      </div>} extras={children}>
      <p>Start with the product you want to make. Tell us which material you need, how much you use and what tests it must pass.</p>
      <p>We work with recyclers to identify batches that match your requirements. Once you qualify the material, records of its origin can help your brand show customers how retired panels became part of a new product.</p>
      <p>Some applications are still in development. Availability depends on the market and the results of material testing.</p>
      <StoryLink href={action.href}>{action.label}</StoryLink>
    </Chapter>
  );
}

export function RecyclingRecord() {
  return (
    <Chapter id="evidence" label="EasyCycle" title="Connecting upstream liability with downstream benefit."
      visual={<img className={s.phones} src="/images/easycycle-phones-hd.webp" alt="EasyCycle screens showing a recycling request, a panel’s journey and a product footprint" loading="lazy" />}>
      <p><strong>Reputation.</strong> When owners pay for recycling, they can show their communities where the panels went. EasyCycle links the pickup to processing records and the destination of the recovered materials.</p>
      <p><strong>Commercial value.</strong> Recyclers can show consistent quality across deliveries to win repeat orders. Brands can pair batch records with production data to back up recycled content claims.</p>
      <p><strong>Carbon value.</strong> Owners can report estimated emissions savings. If a carbon program verifies those reductions and issues credits, eligible owners could sell them to help cover recycling costs.</p>
      <StoryLink href="/easycycle/">Explore EasyCycle</StoryLink>
    </Chapter>
  );
}

export function Network({ children }: { children: ReactNode }) {
  return (
    <Chapter id="network" label="The recycling network" title="Every new line strengthens the network."
      visual={<NetworkGrowth />} extras={children}>
      <p>When a new PV Circulator opens closer to a solar farm, the owner has another pickup option. Lower transport costs can bring more panels to local recyclers.</p>
      <p>As those recyclers process more panels, they spread their fixed costs across more units. Combining materials from several sites helps them fill orders they could not supply alone.</p>
      <p>Repeat orders give recyclers a reason to invest in more capacity. That can bring affordable recycling within reach of the next community.</p>
      <a className={s.link} href="#scale">See where we operate <span aria-hidden="true">↓</span></a>
    </Chapter>
  );
}

export function Pathways({ actions }: { actions: Actions }) {
  const labels = [
    ["owner", "Solar farm owners, EPCs and contractors"],
    ["recycler", "Recyclers"],
    ["materials", "Material users"],
    ["partner", "Governments and strategic partners"],
    ["investor", "Investors"],
  ] as const;
  return (
    <Chapter id="pathways" label="Work with us" title="How can we work together?"
      visual={<nav className={s.pathways} aria-label="Next steps by role">
        {labels.map(([key, name]) => (
          <Link href={actions[key].href} key={key}>
            <div><strong>{name}</strong><span>{actions[key].label}</span></div>
            <span aria-hidden="true">→</span>
          </Link>
        ))}
      </nav>}>
      <p>Planning a panel pickup, evaluating a recycling line or looking for a source of recycled materials? Choose the next step for your project.</p>
    </Chapter>
  );
}
