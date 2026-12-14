"use client";

import { translate, localHref, type OurSolutionLocale } from "../../lib/i18n/narrative";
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

function ProjectMap({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const projects = [
    {
      place: t("California"), x: 161, y: 147, label: "below",
      title: t("Commercial solar panel recycling"),
      description: t("Our California facility processes retired solar panels and recovers materials for manufacturers to use in new products.")
    },
    {
      place: t("United States"), x: 238, y: 125, label: "above",
      title: t("PV Circulator and glass offtake"),
      description: t("We supply PV Circulator equipment to US recyclers and offer to buy the glass they recover from retired solar panels.")
    },
    {
      place: t("Europe"), x: 440, y: 105, label: "above",
      title: t("Integrating PV Circulator into existing facilities"),
      description: t("We’re working with European partners to fit PV Circulator into their existing recycling processes.")
    },
    {
      place: t("Japan"), x: 700, y: 141, label: "above",
      title: t("Introducing PV Circulator to Japanese recyclers"),
      description: t("We’re working with a Japanese trading company to introduce PV Circulator to local recycling operators.")
    },
    {
      place: t("Taiwan"), x: 675, y: 173, label: "below",
      title: t("Hydrogen from recovered silicon"),
      description: t("In Miaoli’s hydrogen zone, we plan to convert silicon recovered from solar cells into hydrogen for fuel cells. This government build-operate-transfer (BOT) project is scheduled to launch in late 2027.")
    },
    {
      place: t("Australia"), x: 703, y: 300, label: "below",
      title: t("Recycling and material upcycling"),
      description: t("Our planned 2027 launch combines PV Circulator with material upcycling to connect local recyclers with industrial users of recovered materials.")
    }
  ];
  const [index, select] = useState(0);
  const selected = projects[index];
  return (
    <div className="hn-visual">
      <div className="hn-map" role="group" aria-label={t("Select a location to explore our projects")}>
        {projects.map((project, i) => (
          <button
            key={project.place}
            type="button"
            className="hn-pin"
            data-label={project.label}
            style={{ left: (project.x / 820) * 100 + "%", top: (project.y / 410) * 100 + "%" }}
            aria-pressed={selected === project}
            aria-controls="location-project"
            onClick={() => select(i)}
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

export function HomeNarrative({ locale = "en-US" }: { locale?: OurSolutionLocale }) {
  const t = translate(locale);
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
      <a className="pv-skip" href="#technology">{t("Skip to PV Circulator")}</a>
      <PublicHeader locale={locale} languagePath="/" />
      <nav className="pv-dots" aria-label={t("Homepage chapters")}>
        {chapters.map(([id, label]) => (
          <a
            href={"#" + id}
            key={id}
            aria-label={t(label)}
            aria-current={active === id ? "location" : undefined}
            onClick={(event) => {
              event.preventDefault();
              jump(id);
            }}
          >
            <i />
            <span>{t(label)}</span>
          </a>
        ))}
      </nav>
      <main>
        <section id="mission" className="pv-screen hn-hero" aria-labelledby="mission-title" data-tone="dark">
          <img
            className="hn-hero-image"
            src="/images/les-mees-solar-panels.webp"
            alt={t("Curving rows of solar panels across a hillside")}
            fetchPriority="high"
          />
          <div className="hn-hero-shade" aria-hidden="true" />
          <div className="hn-hero-copy">
            <p className="hn-eyebrow">PV CIRCONOMY</p>
            <h1 id="mission-title">{t("Every solar panel will retire.{0}We turn that wave into the next supply chain.", <br />)}</h1>
            <p className="hn-lede">{t("We recycle solar panels, supply PV Circulator equipment to local recyclers, and bring their recovered materials together to supply manufacturers.{0}Every new PV Circulator can expand our material recovery network.", <br />)}</p>
            <a className="hn-scroll" href="#technology">
              <span>{t("Scroll")}</span>
              <i />
            </a>
          </div>
        </section>

        <section id="technology" className="pv-screen hn-chapter hn-technology" aria-labelledby="technology-title" data-tone="light">
          <Circulator locale={locale} />
        </section>

        <section id="economics" className="pv-screen hn-chapter hn-economics" aria-labelledby="economics-title" data-tone="light">
          <Upcycling locale={locale} />
        </section>

        <section id="easycycle" className="pv-screen hn-chapter hn-easycycle" aria-labelledby="easycycle-title" data-tone="light">
          <EasyCycle locale={locale} />
        </section>

        <section id="operating" className="pv-screen hn-chapter hn-operating" aria-labelledby="operating-title" data-tone="dark">
          <div className="hn-copy">
            <p className="hn-eyebrow">{t("GLOBAL FOOTPRINT & BUSINESS MODEL")}</p>
            <h2 id="operating-title">{t("Every new line makes the network stronger.")}</h2>
            <p className="hn-body">{t("More PV Circulator installations bring recycling closer to solar panel owners, reducing transportation costs and improving access to local services.")}</p>
            <p className="hn-body">{t("More panels mean greater material volumes. Greater volumes help secure repeat orders, lower unit costs and improve recycler profitability.")}</p>
            <p className="hn-body">{t("As recycling becomes more affordable, more owners participate, creating demand for the next PV Circulator.")}</p>
            <div className="hn-links">
              <Link href={localHref(locale, "/investor/")}>{t("For Investors {0}", <Arrow />)}</Link>
            </div>
          </div>
          <ProjectMap locale={locale} />
        </section>

      </main>
    </div>
  );
}
