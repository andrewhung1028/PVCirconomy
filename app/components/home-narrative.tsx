"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PublicHeader } from "./public-header";
import "./review-home.css";
import { Arrow, Circulator, Upcycling, EasyCycle } from "./solution-chapters";

const chapters = [
  ["mission", "Mission", "dark"],
  ["technology", "Technology", "light"],
  ["economics", "Economics", "light"],
  ["easycycle", "EasyCycle", "light"],
  ["operating", "Global footprint", "dark"],
] as const;

const projects = [
  {
    place: "California", x: 161, y: 147, label: "below",
    title: "Commercial solar panel recycling",
    description: "Our California facility processes retired solar panels and recovers materials for manufacturers to use in new products."
  },
  {
    place: "US", x: 238, y: 125, label: "above",
    title: "PV Circulator and glass offtake",
    description: "We supply PV Circulator equipment to US recyclers and offer to buy the glass they recover from retired solar panels."
  },
  {
    place: "Europe", x: 440, y: 105, label: "above",
    title: "Integrating PV Circulator into existing facilities",
    description: "We’re working with European partners to fit PV Circulator into their existing recycling processes."
  },
  {
    place: "Japan", x: 700, y: 141, label: "above",
    title: "Introducing PV Circulator to Japanese recyclers",
    description: "We’re working with a Japanese trading company to introduce PV Circulator to local recycling operators."
  },
  {
    place: "Taiwan", x: 675, y: 173, label: "below",
    title: "Hydrogen from recovered silicon",
    description: "In Miaoli’s hydrogen zone, we plan to convert silicon recovered from solar cells into hydrogen for fuel cells. The project is scheduled to launch in late 2027."
  },
  {
    place: "Australia", x: 703, y: 300, label: "below",
    title: "Recycling and material upcycling",
    description: "Our planned 2027 launch combines PV Circulator with material upcycling to connect local recyclers with industrial users of recovered materials."
  }
];

function ProjectMap() {
  const [selected, select] = useState(projects[0]);
  return (
    <div className="hn-visual">
      <div className="hn-map" role="group" aria-label="Select a location to explore our projects">
        {projects.map(project => (
          <button
            key={project.place}
            type="button"
            className="hn-pin"
            data-label={project.label}
            style={{ left: (project.x / 820) * 100 + "%", top: (project.y / 410) * 100 + "%" }}
            aria-pressed={selected === project}
            aria-controls="location-project"
            onClick={() => select(project)}
          >
            <span>{project.place}</span>
          </button>
        ))}
      </div>
      <article className="hn-project" id="location-project" aria-live="polite" aria-atomic="true">
        <h3>{selected.place} · {selected.title}</h3>
        <p>{selected.description}</p>
      </article>
    </div>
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
              We recycle solar panels, supply PV Circulator equipment to local recyclers, and bring their recovered materials together to supply manufacturers.
              <br />
              Every new PV Circulator can expand our material recovery network.
            </p>
            <a className="hn-scroll" href="#technology">
              <span>Scroll</span>
              <i />
            </a>
          </div>
        </section>

        <section id="technology" className="pv-screen hn-chapter hn-technology" aria-labelledby="technology-title" data-tone="light">
          <Circulator />
        </section>

        <section id="economics" className="pv-screen hn-chapter hn-economics" aria-labelledby="economics-title" data-tone="light">
          <Upcycling />
        </section>

        <section id="easycycle" className="pv-screen hn-chapter hn-easycycle" aria-labelledby="easycycle-title" data-tone="light">
          <EasyCycle />
        </section>

        <section id="operating" className="pv-screen hn-chapter hn-operating" aria-labelledby="operating-title" data-tone="dark">
          <div className="hn-copy">
            <p className="hn-eyebrow">GLOBAL FOOTPRINT & BUSINESS MODEL</p>
            <h2 id="operating-title">Three connected businesses. One scalable circular loop.</h2>
            <p className="hn-body">Local recyclers process solar panels and earn both recycling fees and income from the materials they recover. PV Circonomy supplies PV Circulator equipment and, through our offtake network, pools the EVA, backsheets and solar cell powder that no single recycler produces in large enough volumes to recycle profitably. Pooling brings these materials to scale, which lowers costs and raises efficiency, and panel owners in turn pay lower recycling fees. The result is an economic system in which all three parties win: lower fees and steady recycling economics keep every material in circulation.</p>
            <div className="hn-links">
              <Link href="/investor/">For Investors <Arrow /></Link>
            </div>
          </div>
          <ProjectMap />
        </section>

      </main>
    </div>
  );
}
