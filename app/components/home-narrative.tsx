"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PublicHeader } from "./public-header";
import "./review-home.css";
import "./home-narrative.css";

const chapters = [
  ["mission", "Mission", "dark"],
  ["technology", "Technology", "light"],
  ["economics", "Economics", "light"],
  ["operating", "Operating", "dark"],
  ["work", "Work", "light"],
] as const;

const metrics = [
  { value: "99.3%", label: "Material recovery rate by weight" },
  { value: ">99%", label: "Recovered glass purity" },
  {
    value: "1 panel / min",
    label: "Rated throughput",
    note: "180,336 panels/yr at 16 h/day, 5 days/wk, 52 wks, 85% speed, 85% uptime",
  },
  { value: "<1 kWh", label: "Energy consumption per panel" },
] as const;

const streams = [
  {
    name: "Recycled Glass → Glass Pozzolan",
    detail: "Cement replacement",
    stage: "In development",
  },
  {
    name: "Cell Powder",
    detail: "Acid and alkaline routes for silver and hydrogen recovery",
    stage: "In development",
  },
  {
    name: "EVA",
    detail: "De-crosslinked and remade into foam materials",
    stage: "In development",
  },
  {
    name: "Silicates for Carbon Sequestration",
    detail: "Silicon and glass conversion",
    stage: "Planning stage",
  },
] as const;

const proofs = [
  {
    place: "Menifee, California",
    detail: "Operating recycling facility with full traceability from intake to material output",
  },
  {
    place: "United States & Europe",
    detail: "Active commercial deployment for recyclers and project owners",
  },
  {
    place: "Australia",
    detail: "Planned launch in 2027",
  },
] as const;

const actions = [
  {
    title: "Recycle Your Panels",
    copy: "Need compliant, traceable decommissioning for end-of-life solar modules?",
    label: "Request Recycling Service",
    href: "/recycling-estimate/",
  },
  {
    title: "Buy PV Circulator",
    copy: "Build a profitable solar recycling line with modular equipment and offtake support.",
    label: "Explore PV Circulator",
    href: "/pv-circulator/",
  },
  {
    title: "Invest in PV Circonomy",
    copy: "Explore our platform, unit economics logic, and long-term roadmap.",
    label: "For Investors",
    href: "/investors/",
  },
] as const;

function Arrow() {
  return (
    <svg width="20" height="16" viewBox="0 0 24 20" fill="none" aria-hidden="true">
      <path d="M1 10h21M14 2l8 8-8 8" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

const legacyServiceAnchors = new Set(["pricing", "delivery", "recycling", "faq", "traceability"]);

export function HomeNarrative() {
  const [active, setActive] = useState<(typeof chapters)[number][0]>("mission");

  useEffect(() => {
    const anchor = location.hash.replace(/^#/, "");
    if (legacyServiceAnchors.has(anchor)) location.replace("/recycling-estimate/");
  }, []);

  useEffect(() => {
    const nodes = chapters
      .map(([id]) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const marker = 80;
        let selected = nodes[0];
        for (const el of nodes) {
          if (el.getBoundingClientRect().top <= marker) selected = el;
        }
        if (selected) setActive(selected.id as (typeof chapters)[number][0]);
      });
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);

  function jump(id: string) {
    document.getElementById(id)?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
    history.replaceState(null, "", "#" + id);
  }

  const light = chapters.find(([id]) => id === active)?.[2] === "light";

  return (
    <div className={"pv-review hn-page" + (light ? " pv-light-nav" : "")}>
      <a className="pv-skip" href="#work">
        Skip to ways to work with PV Circonomy
      </a>
      <PublicHeader />
      <nav className="pv-dots" aria-label="Homepage chapters">
        {chapters.map(([id, label]) => (
          <a
            href={"#" + id}
            key={id}
            aria-label={label + " chapter"}
            aria-current={active === id ? "location" : undefined}
            onClick={(event) => {
              event.preventDefault();
              jump(id);
            }}
          >
            <i />
            <span>{label}</span>
          </a>
        ))}
      </nav>
      <main>
        <section id="mission" className="pv-screen hn-hero" aria-labelledby="mission-title" data-tone="dark">
          <img
            className="hn-hero-image"
            src="/images/les-mees-solar-panels.webp"
            alt="Curving rows of solar panels across a hillside"
            fetchPriority="high"
          />
          <div className="hn-hero-shade" aria-hidden="true" />
          <div className="hn-hero-copy">
            <p className="hn-eyebrow">PV CIRCONOMY</p>
            <h1 id="mission-title">
              Every solar panel will retire.
              <br />
              We turn that wave into the next supply chain.
            </h1>
            <p className="hn-lede">
              Our mission is to turn end-of-life solar panels into the resources for the next generation of renewable energy, without environmental impact and with real economic incentive.
            </p>
            <a className="hn-scroll" href="#technology" onClick={(event) => { event.preventDefault(); jump("technology"); }}>
              <span>Scroll</span>
              <i />
            </a>
          </div>
        </section>

        <section id="technology" className="pv-screen hn-chapter hn-technology" aria-labelledby="technology-title" data-tone="light">
          <div className="hn-copy">
            <p className="hn-eyebrow">THE TECHNOLOGY</p>
            <h2 id="technology-title">Dry, layer-by-layer separation. No chemicals. No heat. No process water.</h2>
            <p className="hn-body">
              Conventional recycling shreds panels into low-value mixed waste or relies on energy-intensive thermal and chemical steps. PV Circulator separates crystalline-silicon panels layer by layer in a dry mechanical process, preserving the purity that makes recovered materials worth selling.
            </p>
          </div>
          <figure className="hn-photo">
            <img src="/images/circulator-process.jpg" alt="A crystalline-silicon panel moving through PV Circulator rollers" />
            <figcaption>PV Circulator · layer-by-layer separation</figcaption>
          </figure>
          <div className="hn-copy">
            <div className="hn-metrics">
              {metrics.map((metric) => (
                <article key={metric.value}>
                  <strong>{metric.value}</strong>
                  <p>{metric.label}</p>
                  {"note" in metric && metric.note ? <small>{metric.note}</small> : null}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="economics" className="pv-screen hn-chapter hn-economics" aria-labelledby="economics-title" data-tone="light">
          <div className="hn-copy">
            <p className="hn-eyebrow">ECONOMICS & MATERIAL UPCYCLING</p>
            <h2 id="economics-title">Regulation can require recycling. Only economics sustains it.</h2>
            <p className="hn-body">
              Clean separation is only half the equation. PV Circonomy pairs equipment with guaranteed offtake for specification-grade output and develops Material Upcycling streams that turn recovered layers into industrial feedstocks:
            </p>
          </div>
          <div className="hn-copy">
            <div className="hn-streams">
              {streams.map((stream) => (
                <article key={stream.name}>
                  <div>
                    <h3>{stream.name}</h3>
                    <p>{stream.detail}</p>
                  </div>
                  <p className={"hn-stage" + (stream.stage === "Planning stage" ? " is-planning" : "")}>{stream.stage}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="operating" className="pv-screen hn-chapter hn-operating" aria-labelledby="operating-title" data-tone="dark">
          <div className="hn-copy">
            <p className="hn-eyebrow">OPERATING TODAY</p>
            <h2 id="operating-title">Proven in California. Built to scale worldwide.</h2>
            <p className="hn-body">
              Our containerized, modular system is built to deploy close to retiring solar assets, cutting transport cost and scaling site by site.
            </p>
            <div className="hn-proofs">
              {proofs.map((proof) => (
                <article key={proof.place}>
                  <h3>{proof.place}</h3>
                  <p>{proof.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="work" className="pv-screen hn-chapter hn-close" aria-labelledby="work-title" data-tone="light">
          <div className="hn-copy">
            <p className="hn-eyebrow">WORK WITH PV CIRCONOMY</p>
            <h2 id="work-title">Three ways to close the solar loop.</h2>
            <div className="hn-actions">
              {actions.map((action) => (
                <article key={action.href}>
                  <h3>{action.title}</h3>
                  <p>{action.copy}</p>
                  <Link className="pv-button" href={action.href}>
                    {action.label} <Arrow />
                  </Link>
                </article>
              ))}
            </div>
          </div>
          <footer className="pv-footer">
            <span>© {new Date().getFullYear()} PV Circonomy</span>
            <a className="pv-text-button" href="#mission" onClick={(event) => { event.preventDefault(); jump("mission"); }}>
              Back to top
            </a>
          </footer>
        </section>
      </main>
    </div>
  );
}
