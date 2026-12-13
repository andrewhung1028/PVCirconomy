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
  ["easycycle", "EasyCycle", "light"],
  ["operating", "Global footprint", "dark"],
] as const;

const metrics = [
  ["99.3%", "Recovery by weight"],
  [">99%", "Glass purity"],
  ["1.5%", "Measured silver in cell powder"],
  ["30–40 m²", "Equipment footprint"],
  ["1 panel / min", "Throughput"],
  ["<1 kWh / panel", "Energy consumption"],
];

const streams = [
  ["Recycled glass", "Glass Pozzolan", "A cement replacement made from recovered glass."],
  ["Cell powder", "Silver & hydrogen", "Exploring acid and alkaline recovery routes."],
  ["EVA", "Foam", "De-crosslinked EVA for foam production."],
  ["Silicon & glass", "Silicates for carbon sequestration", "A proposed way to bind carbon in minerals."],
];

const proofs = [
  ["Menifee, California", "Operating today"],
  ["United States & Europe", "Current target markets"],
  ["Australia", "Planned launch in 2027"],
];

const actions = [
  ["Request Recycling Service", "/recycling/"],
  ["Explore PV Circulator", "/pv-circulator/"],
  ["For Investors", "/investors/"],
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
            <a className="hn-scroll" href="#technology">
              <span>Scroll</span>
              <i />
            </a>
          </div>
        </section>

        <section id="technology" className="pv-screen hn-chapter hn-technology" aria-labelledby="technology-title" data-tone="light">
          <div className="hn-copy">
            <p className="hn-eyebrow">THE TECHNOLOGY</p>
            <h2 id="technology-title">Recover more. Keep materials pure.</h2>
            <p className="hn-body">
              PV Circulator separates panels layer by layer. The dry process recovers glass, metals and cell powder in separate streams, preserving both yield and purity.
            </p>
          </div>
          <div className="hn-visual">
            <img className="hn-process" src="/images/home-circulator.webp" alt="Rollers and milling equipment inside PV Circulator" />
            <dl className="hn-metrics">
              {metrics.map(([value, label]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
            <p className="hn-assumptions">
              <strong>180,336 panels/yr</strong> at 16 h/day, 5 days/week, 52 weeks,
              1 panel/min, 85% speed and 85% uptime.
            </p>
          </div>
        </section>

        <section id="economics" className="pv-screen hn-chapter hn-economics" aria-labelledby="economics-title" data-tone="light">
          <div className="hn-copy">
            <p className="hn-eyebrow">Material Upcycling</p>
            <h2 id="economics-title">Recycling needs a market for every layer.</h2>
            <p className="hn-body">
              Selling recovered materials can help cover recycling costs. We’re developing new uses for them, from glass in cement to EVA in foam.
            </p>
          </div>
          <div className="hn-visual">
            <div className="hn-streams">
              {streams.map(([input, output, detail], index) => (
                <article key={input}>
                  <div className="hn-input">{input}<Arrow /></div>
                  <div>
                    <h3>{output}</h3>
                    <p>{detail}</p>
                    <span className="hn-stage">{index === 3 ? "Planning stage" : "In development"}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="easycycle" className="pv-screen hn-chapter hn-easy" aria-labelledby="easy-title" data-tone="light">
          <div className="hn-copy">
            <p className="hn-eyebrow">EasyCycle</p>
            <h2 id="easy-title">Show where every batch went.</h2>
            <p className="hn-body">
              EasyCycle turns equipment data into a recycling passport. Use it to close out a project and document recovery for sustainability reports.
            </p>
            <Link className="pv-button" href="/easycycle/">Explore EasyCycle <Arrow /></Link>
          </div>
          <div className="hn-visual">
            <div className="hn-passport">
              <h3>Recycling passport</h3>
              <dl>
                <div><dt>Batch record</dt><dd>Which panels were processed and how</dd></div>
                <div><dt>Material recovery</dt><dd>How much was recovered and where it went</dd></div>
                <div><dt>Environmental data</dt><dd>Energy use and carbon emissions for the batch</dd></div>
              </dl>
              <p>EasyCycle</p>
            </div>
          </div>
        </section>

        <section id="operating" className="pv-screen hn-chapter hn-operating" aria-labelledby="operating-title" data-tone="dark">
          <div className="hn-copy">
            <p className="hn-eyebrow">Global footprint</p>
            <h2 id="operating-title">Commercial recycling in California.</h2>
            <p className="hn-body">
              We recycle panels in Menifee and offer PV Circulator to local operators so they can recycle closer to solar projects.
            </p>
          </div>
          <div className="hn-visual">
            <img className="hn-map" src="/images/home-footprint.svg" alt="Menifee in Southern California, the United States, Europe and Australia" />
            <div className="hn-proofs">
              {proofs.map(([place, status]) => (
                <article key={place}>
                  <h3>{place}</h3>
                  <p>{status}</p>
                </article>
              ))}
            </div>
          </div>
          <nav id="work" className="hn-actions" aria-label="Work with PV Circonomy">
            {actions.map(([label, href]) => (
              <Link key={href} href={href}>{label} <Arrow /></Link>
            ))}
          </nav>
        </section>
      </main>
    </div>
  );
}
