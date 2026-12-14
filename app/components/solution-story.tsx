import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ProcessPlaylist } from "./pv-circulator-page";
import { NetworkGrowth, OfftakeMaterials } from "./material-network";
import { MobileFilm } from "../investor/mobile-film";
import supply from "../investor/supply.module.css";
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

type BenefitTab = {
  label: string;
  title: string;
  body: ReactNode;
  anchor?: string;
  visual: ReactNode | ((selected: boolean) => ReactNode);
};

export function BenefitChapter({ id, label, tabs, initialTab = 0, gray, extras }: {
  id: string;
  label: string;
  tabs: BenefitTab[];
  initialTab?: number;
  gray?: boolean;
  extras?: ReactNode;
}) {
  const [active, select] = useState(initialTab);
  const linkedIndex = tabs.findIndex(tab => tab.anchor);
  const anchor = tabs[linkedIndex]?.anchor;

  // A former standalone chapter can now point directly into a benefit tab.
  useEffect(() => {
    if (!anchor) return;
    function revealTab() {
      select(linkedIndex);
      requestAnimationFrame(() => {
        const target = window.matchMedia("(max-width: 760px)").matches ? anchor : id;
        if (target) document.getElementById(target)?.scrollIntoView({ block: "start" });
      });
    }
    function followHash() {
      if (location.hash === "#" + anchor) revealTab();
    }
    function followLink(event: MouseEvent) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      // Next.js links and repeated clicks on the same fragment may not fire hashchange.
      if (event.target instanceof Element && event.target.closest("a")?.getAttribute("href") === "#" + anchor) revealTab();
    }
    followHash();
    window.addEventListener("hashchange", followHash);
    document.addEventListener("click", followLink);
    return () => {
      window.removeEventListener("hashchange", followHash);
      document.removeEventListener("click", followLink);
    };
  }, [anchor, id, linkedIndex]);
  return (
    <section id={id} aria-labelledby={id + "-label"} className={`pv-screen ${s.chapter} ${gray ? s.gray : ""}`}>
      <div className={`${s.spread} ${s.benefitSpread}`}>
        <div className={s.benefitHeader}>
          <div className={s.label} id={id + "-label"}>{label}</div>
          <div className={`pvc2-spec-tabs ${s.benefitTabs}`} role="tablist" aria-labelledby={id + "-label"}
            onKeyDown={event => {
              const next = event.key === "ArrowRight" ? (active + 1) % tabs.length
                : event.key === "ArrowLeft" ? (active + tabs.length - 1) % tabs.length
                : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : -1;
              if (next < 0) return;
              event.preventDefault();
              select(next);
              event.currentTarget.querySelectorAll("button")[next].focus({ preventScroll: true });
            }}>
            {tabs.map((tab, index) => (
              <button key={tab.label} id={id + "-tab-" + index} role="tab" type="button"
                aria-controls={id + "-panel-" + index} aria-selected={active === index}
                tabIndex={active === index ? 0 : -1} onClick={() => select(index)}>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        {tabs.map((tab, index) => (
          <div key={tab.label} className={s.benefitPanel} id={id + "-panel-" + index} role="tabpanel"
            aria-labelledby={id + "-tab-" + index} aria-hidden={active !== index} inert={active !== index}>
            <div className={s.copy}>
              <h2 id={active === index ? id + "-title" : undefined}>{tab.title}</h2>
              {tab.body}
            </div>
            <div className={s.visual} id={tab.anchor}>
              {typeof tab.visual === "function" ? tab.visual(active === index) : tab.visual}
            </div>
          </div>
        ))}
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
    id: "owner", label: "Panel owners", photo: "les-mees-solar-panels.webp",
    title: "Get more from your recycling budget.",
    body: "Local recycling can lower your bill. Show your community where and how your panels were recycled to build trust. EasyCycle also helps you report estimated carbon savings. If a carbon program verifies the reductions and issues tradable credits, eligible owners could sell them to help cover recycling costs.",
  },
  {
    id: "recycler", label: "Recyclers", photo: "easycycle-menifee.webp",
    title: "Earn more from every panel you process.",
    body: "Separating the layers keeps glass clean and concentrates silver in the cell powder, making it more valuable to refiners. An offtake agreement can cut disposal costs and secure a buyer. Under agreed terms, we buy qualifying cell powder and accept EVA and backsheets at no disposal charge.",
  },
  {
    id: "materials", label: "Material users", photo: "materials/03_low_carbon_cement_concrete.png",
    title: "Give customers a reason to choose your brand.",
    body: "We help you find recycled materials that meet your quality standards. Pair EasyCycle’s batch history with your production records to show customers where the materials came from and how much you used. That evidence builds trust in your brand.",
  },
  {
    id: "partner", label: "Governments and communities",
    title: "Build a responsible local recycling industry.",
    body: "Recycling nearby can shorten truck journeys and keep more material out of the waste stream. Local recyclers can supply regional manufacturers. Authorities can use shipment records to check where panels went, how much material was recovered and who received it.",
  },
] as const;

export function Benefits({ actions }: { actions: Actions }) {
  const [selected, select] = useState<(typeof roles)[number]>(roles[0]);
  const action = actions[selected.id];
  return (
    <Chapter id="stakes" label="Shared benefits" title="Who benefits from better recycling?" gray
      visual={<div id="role-benefit" aria-live="polite" className={s.benefit}>
        {selected.id === "partner" ? (
          <div className={`${supply.visual} ${s.mobileFilm}`} aria-live="off">
            <MobileFilm />
          </div>
        ) : (
          <img className={s.photo} src={"/images/" + selected.photo} alt="" loading="lazy" />
        )}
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

export function EasyCycleScreens() {
  return <img className={s.phones} src="/images/easycycle-phones-hd.webp" width="3072" height="2048" alt="EasyCycle showing a pickup request, a recycling journey and a product footprint" loading="lazy" />;
}

export function LocalRecycling({ action, carbonVisual, children }: {
  action: Actions["owner"];
  carbonVisual: ReactNode;
  children: ReactNode;
}) {
  return (
    <BenefitChapter id="owners" label="For panel owners" gray extras={children} tabs={[
      {
        label: "Lower recycling costs",
        title: "Bring recycling closer to where panels retire.",
        body: <>
          <p>Glass makes up most of a solar panel’s weight. Shipping thousands of intact panels to a distant plant can add a substantial cost to a retirement project.</p>
          <p>A local recycler can bring a compact PV Circulator line to a suitable site or operate nearby. Shorter trips can reduce freight costs, and selling recovered materials can help keep processing fees down.</p>
          <p>Share your site location, panel count and pickup schedule to assess the options for your project.</p>
          <StoryLink href={action.href}>{action.label}</StoryLink>
        </>,
        visual: <img className={s.photo} src="/images/pvc-deploy-onsite.webp" alt="An on-site PV Circulator installation at a solar farm" loading="lazy" />,
      },
      {
        label: "Public trust",
        title: "Show your community where the panels went.",
        body: <>
          <p>When neighbors ask what happened to retired panels, you can show them who collected the panels, how the recycler processed them and where the recovered materials went.</p>
          <p>EasyCycle links those records in a digital passport. Sharing that evidence with residents and investors helps build your reputation for responsible recycling.</p>
          <StoryLink href="/easycycle/">Explore EasyCycle</StoryLink>
        </>,
        visual: <EasyCycleScreens />,
      },
      {
        label: "Carbon savings",
        title: "Measure the emissions your project could save.",
        body: <>
          <p>How much carbon could you save by choosing a different recycler? Compare the emissions from the electricity each method uses to process the same quantity of panels.</p>
          <p>Use EasyCycle records to report estimated emissions savings. If a carbon program verifies the reductions and issues tradable credits, eligible owners could sell them to offset part of the recycling bill.</p>
          <StoryLink href="/easycycle/">See what EasyCycle records</StoryLink>
        </>,
        visual: carbonVisual,
      },
    ]} />
  );
}

export function Offtake({ actions, productHref, infeedPanelsPerPallet, children }: {
  actions: Actions;
  productHref: string;
  infeedPanelsPerPallet: number;
  children: ReactNode;
}) {
  return (
    <BenefitChapter id="offtake" label="For recyclers" initialTab={2} extras={children} tabs={[
      {
        label: "Higher material value",
        title: "Keep more silver in the cell powder.",
        body: <>
          <p>Refiners test each shipment for silver. When glass mixes with the cell powder, it dilutes the silver and reduces the value of each tonne of powder.</p>
          <p>PV Circulator separates the glass before collecting the cells. The concentrated powder gives refiners more silver per tonne, and the clean glass can go to a separate buyer.</p>
          <StoryLink href="#first-principles">See how the layers separate</StoryLink>
        </>,
        visual: <div className={s.materialPair}>
          <figure><img src="/images/materials/cell-powder-detail.webp" alt="" loading="lazy" /><figcaption>Recovered cell powder</figcaption></figure>
          <figure><img src="/images/materials/05_high_purity_silver_recovery.png" alt="" loading="lazy" /><figcaption>Silver after refining</figcaption></figure>
        </div>,
      },
      {
        label: "Lower costs",
        anchor: "first-principles",
        title: "Spend less on handling and disposal.",
        body: <>
          <p>PV Circulator separates each layer mechanically. Clean glass and concentrated cell powder give recyclers more options for selling what they recover.</p>
          <p>Automated separation reduces manual handling. Keeping glass, metals and polymers apart also leaves less mixed waste to treat or dispose of.</p>
          <p>In supported markets, PV Circonomy accepts qualifying EVA and backsheets at no disposal charge under agreed terms. Use your monthly panel volume to estimate the cost of running a line.</p>
          <StoryLink href={actions.recycler.href}>{actions.recycler.label}</StoryLink>
        </>,
        visual: selected => (
          <div className={s.processPlayer} role="group" aria-label="PV Circulator operation">
            <ProcessPlaylist inline active={selected} infeedPanelsPerPallet={infeedPanelsPerPallet} />
          </div>
        ),
      },
      {
        label: "Reliable offtake",
        title: "Who buys the recovered materials?",
        body: <>
          <p>It can take one recycler months to accumulate enough material to fulfill a refiner’s request. In the meantime, unsold batches tie up cash and storage space.</p>
          <p>Under material offtake agreements, PV Circonomy buys qualifying cell powder and arranges collection of EVA and backsheets. We pool batches of the same grade from multiple sites to reach the volumes needed for industrial-scale processing.</p>
          <p>Recyclers gain access to buyers. Refiners and manufacturers get a more dependable supply of recovered materials.</p>
          <div className={s.links}>
            <StoryLink href={productHref + "#business-model"}>Review offtake terms</StoryLink>
            <StoryLink href={actions.offtake.href}>{actions.offtake.label}</StoryLink>
          </div>
        </>,
        visual: <OfftakeMaterials />,
      },
    ]} />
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
    <BenefitChapter id="materials" label="For material users" gray extras={children} tabs={[
      {
        label: "Quality recycled materials",
        title: "Find recycled materials that meet your specifications.",
        body: <>
          <p>Start with the product you want to make. Tell us which material you need, how much you use and what tests it must pass.</p>
          <p>We work with recyclers to identify batches that match your requirements. You can check each batch against your specifications and trace it back to its source.</p>
          <p>Some applications are still in development. Availability depends on the market and the results of material testing.</p>
          <StoryLink href={action.href}>{action.label}</StoryLink>
        </>,
        visual: <div className={s.applications}>
          {applications.map(([material, title, description, slug, image, anchor = ""]) => (
            <Link key={material} href={`/material-upcycling/${slug}/${anchor}`}>
              <img src={"/images/" + image} alt="" loading="lazy" />
              <div><small>{material}</small><h3>{title}</h3><p>{description}</p></div>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>,
      },
      {
        label: "Brand value",
        title: "Give customers proof of recycled content.",
        body: <>
          <p>The foam in a shoe can start as the protective EVA layer in a solar panel. Once the foam passes your tests, you can tell customers exactly which part of the shoe uses recycled material.</p>
          <p>Pair EasyCycle’s batch history with your production records to show where the EVA came from and how much you used. That evidence gives customers a reason to trust your brand’s recycled content claims.</p>
          <StoryLink href="/easycycle/">Explore material traceability</StoryLink>
        </>,
        visual: <div className={s.materialPair}>
          <figure><img src="/images/materials/08_decrosslinked_eva_foam.png" alt="" loading="lazy" /><figcaption>Recovered EVA</figcaption></figure>
          <figure><img src="/images/easycycle-footwear.webp" alt="" loading="lazy" /><figcaption>Foam for footwear</figcaption></figure>
        </div>,
      },
    ]} />
  );
}

export function Network({ children }: { children: ReactNode }) {
  return (
    <Chapter id="network" label="The recycling network" title="Every new line strengthens the network."
      visual={<NetworkGrowth>
        <li><b>More lines</b>Local recyclers reach more sites.</li>
        <li><b>Better service</b>Owners get more pickup options.</li>
        <li><b>More panels</b>More owners choose local recycling.</li>
        <li><b>Lower costs</b>Fixed costs spread over more panels.</li>
        <li><b>Higher margins</b>Recyclers can earn more per panel.</li>
        <li><b>Lower fees</b>More projects support the next line.</li>
      </NetworkGrowth>} extras={children}>
      <p>When a new PV Circulator opens closer to a solar farm, the owner has another pickup option. Lower transport costs can bring more panels to local recyclers.</p>
      <p>As those recyclers process more panels, they spread their fixed costs across more units. Combining materials from several sites helps them fill orders they could not supply alone.</p>
      <p>Repeat orders give recyclers a reason to invest in more capacity. That can bring affordable recycling within reach of the next community.</p>
      <a className={s.link} href="#scale">See where we operate <span aria-hidden="true">↓</span></a>
    </Chapter>
  );
}

export function Pathways({ actions }: { actions: Actions }) {
  const labels = [
    ["owner", "Panel owners, EPCs and contractors"],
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
