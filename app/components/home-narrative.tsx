"use client";

import { materials } from "../material-upcycling/materials";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PublicHeader } from "./public-header";
import "./review-home.css";
import "./home-narrative.css";

const chapters = [
  ["mission", "Mission", "dark"],
  ["technology", "Technology", "light"],
  ["economics", "Economics", "light"],
  ["easycycle", "EasyCycle", "light"],
  ["operating", "Global footprint", "dark"],
] as const;

const metrics = [
  ["99.3%", "Recovery rate by weight"],
  [">99%", "Glass purity"],
  ["32.65 m²", "Compact deployable footprint (Basic model body)"],
  ["100+ MW/yr", "Annual capacity*"],
];

const businesses = [
  ["01 · Recycling in California", "At our Menifee facility, we recycle retired solar panels and recover materials for manufacturers to use in new products."],
  ["02 · PV Circulator equipment", "Our modular systems let recyclers process panels near the solar sites they serve. Our focus is the US and Europe. We plan to launch in Australia in 2027."],
  ["03 · Global offtake network", "By pooling supply, we can meet the volume needs of industrial buyers and help keep every material in circulation."]
];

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
    function followServiceLink() {
      if (legacyServiceAnchors.has(location.hash.slice(1))) {
        location.replace("/recycling/" + location.search + location.hash);
      }
    }
    followServiceLink();
    addEventListener("hashchange", followServiceLink);
    return () => removeEventListener("hashchange", followServiceLink);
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
      <a className="pv-skip" href="#technology">
        Skip to PV Circulator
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
            <a className="hn-scroll" href="#technology">
              <span>Scroll</span>
              <i />
            </a>
          </div>
        </section>

        <section id="technology" className="pv-screen hn-chapter hn-technology" aria-labelledby="technology-title" data-tone="light">
          <div className="hn-copy">
            <p className="hn-eyebrow">PV CIRCULATOR</p>
            <h2 id="technology-title">Built for material quality, not just throughput.</h2>
            <p className="hn-body">Most recyclers focus only on tipping fees and aluminum frames, shredding the rest of the panel into low-value mixed waste. Yet solar panels are engineered to last over 25 years, meaning their core materials remain virtually as intact at end-of-life as the day they were manufactured. PV Circulator uses automated, layer-by-layer mechanical separation inside a compact 32.65 m² footprint to preserve that value, recovering clean, market-ready fractions at 100+ MW per year right where retired panels accumulate.</p>
            <div className="hn-links">
              <Link href="/pv-circulator/">Explore PV Circulator <Arrow /></Link>
            </div>
          </div>
          <div className="hn-visual">
            <img className="hn-process" src="/images/home-circulator.webp" alt="Rollers and milling equipment inside PV Circulator" />
            <dl className="hn-metrics">
              {metrics.map(([value, label]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
            <p className="hn-assumptions"><strong>336,960 panels/yr</strong> at 1 panel/min, &lt;1 kWh/panel</p>
            <p className="hn-assumptions">* Assumes 60 panels/hr, 24 hr/day, 5 days/week, 52 weeks/yr, 90% uptime, and 300 W/panel (336,960 panels/yr ≈ 101 MW/yr).</p>
          </div>
        </section>

        <section id="economics" className="pv-screen hn-chapter hn-economics" aria-labelledby="economics-title" data-tone="light">
          <div className="hn-copy">
            <p className="hn-eyebrow">MATERIAL UPCYCLING</p>
            <h2 id="economics-title">Where recycling turns from a cost center into a materials business.</h2>
            <p className="hn-body">Conventional recyclers stop at dismantling and sell contaminated scrap at a discount, leaving recycling dependent on disposal fees. PV Circonomy captures the highest economic value in the chain: because our separation preserves virgin-like purity, we upgrade every fraction into industrial-grade feedstocks, from low-carbon cement pozzolans and high-purity silver to hydrogen byproducts, PCR polymers, EVA foam, and carbon-sequestration silicates. That downstream value is what makes circular solar economically self-sustaining.</p>
          </div>
          <div className="hn-visual">
            <div className="hn-tiles">
              {materials.map(({ title, slug, image }) => (
                <Link key={slug} href={`/material-upcycling/${slug}/`}>
                  <img src={`/images/materials/${image}`} alt="" loading="lazy" />
                  <span>{title}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section id="easycycle" className="pv-screen hn-chapter hn-easycycle" aria-labelledby="easycycle-title" data-tone="light">
          <div className="hn-copy">
            <p className="hn-eyebrow">EASYCYCLE</p>
            <h2 id="easycycle-title">Connecting upstream accountability with downstream material value.</h2>
            <p className="hn-body">For upstream solar asset owners, recycling is a reputation issue: they need verifiable proof of where end-of-life panels actually go. For downstream industrial buyers, recycled feedstocks only work when origin, purity, and carbon data can be trusted. EasyCycle bridges both sides directly from the machine, turning every processed batch into an auditable digital passport that protects upstream brand credibility while qualifying downstream materials for premium offtake, Scope 3, and EU DPP compliance.</p>
            <div className="hn-links">
              <Link href="/recycling/">Request Recycling Service <Arrow /></Link>
              <Link href="/easycycle/">Explore EasyCycle <Arrow /></Link>
            </div>
          </div>
          <div className="hn-visual">
            <img className="hn-phones" src="/images/easycycle-phones-hd.webp" alt="EasyCycle screens for requesting solar panel recycling, tracing a batch and reviewing its carbon footprint" />
          </div>
        </section>

        <section id="operating" className="pv-screen hn-chapter hn-operating" aria-labelledby="operating-title" data-tone="dark">
          <div className="hn-copy">
            <p className="hn-eyebrow">GLOBAL FOOTPRINT & BUSINESS MODEL</p>
            <h2 id="operating-title">Three connected businesses. One scalable circular loop.</h2>
            <p className="hn-body">Local recyclers earn fees for processing solar panels. We supply PV Circulator equipment. Through our offtake network, we pool EVA, backsheets and solar cell powder from our recycling partners. Together, we can reach the volumes needed to recycle these materials profitably. That helps lower fees for panel owners and gives recyclers a steadier income.</p>
            <div className="hn-links">
              <Link href="/investors/">For Investors <Arrow /></Link>
            </div>
          </div>
          <div className="hn-visual">
            <img className="hn-map" src="/images/home-footprint.svg" alt="Commercial recycling in Menifee, target markets in the US and Europe, and a planned launch in Australia in 2027" />
            <div className="hn-businesses">
              {businesses.map(([name, description]) => (
                <article key={name}>
                  <h3>{name}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}
