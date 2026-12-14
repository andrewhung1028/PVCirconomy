import { translate, localHref, type OurSolutionLocale } from "../../lib/i18n/narrative";
import type { ReactNode } from "react";
import Link from "next/link";
import { materials } from "../material-upcycling/materials";
import "./home-narrative.css";

export function Arrow() {
  return (
    <svg width="20" height="16" viewBox="0 0 24 20" fill="none" aria-hidden="true">
      <path d="M1 10h21M14 2l8 8-8 8" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

type ChapterProps = { investor?: boolean };

export function Circulator({ locale = "en-US", investor, children }: ChapterProps & { children?: ReactNode } & { locale?: OurSolutionLocale }) {
  const t = translate(locale);
  const metrics = [
    ["99.3%", t("Recovery rate by weight")],
    [">99%", t("Glass purity")],
    ["32.65 m²", t("Compact deployable footprint (Basic model body)")],
    [t("100+ MW/yr"), t("Annual capacity*")],
  ];
  const Label = investor ? "small" : "p";
  return (
    <>
      <div className="hn-copy">
        <Label className="hn-eyebrow">PV CIRCULATOR</Label>
        <h2 id="technology-title">{investor ? t("How do you separate a panel without crushing the glass?") : t("Built for material quality and throughput.")}</h2>
        {investor ? (
          <>
            <p className="hn-body">{t("After the junction box and frame come off, PV Circulator removes the backsheet, then separates the cells and encapsulant from the glass. The dry process keeps the glass intact and concentrates silver in a small fraction of the original shipment.")}</p>
            <p className="hn-body">{t("The 3D animation follows one panel through all seven stations of the Premium line. Sites that remove junction boxes separately can use the Basic line, which has a 351 sq ft footprint. Both configurations need additional space for access, staging, and storage.")}</p>
          </>
        ) : (
          <>
            <p className="hn-body">{t("Most recyclers focus only on tipping fees and aluminum frames, shredding the rest of the panel into low-value mixed waste.")}</p>
            <p className="hn-body">{t("Solar panels are engineered to last over 25 years. When they retire, much of the value of their materials remains.")}</p>
            <p className="hn-body">{t("PV Circulator separates each layer mechanically, preserving the purity and physical properties of recovered materials.")}</p>
            <p className="hn-body">{t("Each line gives a local recycler the ability to produce consistent, high-quality materials that manufacturers can use again.")}</p>
          </>
        )}
        <div className="hn-links">
          <Link href={localHref(locale, "/pv-circulator/")}>{t("Explore PV Circulator {0}", <Arrow />)}</Link>
        </div>
      </div>
      <div className={investor ? undefined : "hn-visual"}>
        {children ?? <img className="hn-process" src="/images/home-circulator.webp" alt={t("Rollers and milling equipment inside PV Circulator")} />}
        <dl className="hn-metrics">
          {metrics.map(([value, label]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        <p className="hn-assumptions">{t("{0} at 1 panel/min, <1 kWh/panel", <strong>{t("336,960 panels/yr")}</strong>)}</p>
        <p className="hn-assumptions">{t("* Assumes 60 panels/hr, 24 hr/day, 5 days/week, 52 weeks/yr, 90% uptime, and 300 W/panel (336,960 panels/yr ≈ 101 MW/yr).")}</p>
      </div>
    </>
  );
}

export function Upcycling({ locale = "en-US", investor }: ChapterProps & { locale?: OurSolutionLocale }) {
  const t = translate(locale);
  const Label = investor ? "small" : "p";
  return (
    <>
      <div className="hn-copy">
        <Label className="hn-eyebrow">MATERIAL UPCYCLING</Label>
        <h2 id="economics-title">{investor ? t("What could buyers make with recovered materials?") : t("One equipment sale can lead to years of material supply.")}</h2>
        {investor ? (
          <p className="hn-body">{t("We are developing glass pozzolan for concrete, silver recovery from cell powder, and recycled EVA foam for footwear. Each application has a different test. Concrete must meet strength requirements, refiners need a consistent grade, and foam must hold up in use. Buyers qualify a material before placing repeat orders.")}</p>
        ) : (
          <>
            <p className="hn-body">{t("A single recycler may take months to accumulate enough material to fill a manufacturer’s order.")}</p>
            <p className="hn-body">{t("Through material offtake agreements, PV Circonomy brings together qualifying materials from multiple PV Circulator operators, creating a more reliable supply for industrial buyers.")}</p>
            <p className="hn-body">{t("As more lines join the network, we can supply larger orders more frequently, reduce handling costs and develop higher-value applications for recovered materials.")}</p>
          </>
        )}
        {investor && (
          <div className="hn-links">
            <Link href={localHref(locale, "/material-upcycling/")}>{t("Explore Material Upcycling {0}", <Arrow />)}</Link>
          </div>
        )}
      </div>
      <div className={investor ? undefined : "hn-visual"}>
        <div className="hn-tiles">
          {materials.map(({ title, slug, image, tileImage }) => (
            <Link key={slug} href={`/material-upcycling/${slug}/`}>
              <img src={`/images/materials/${tileImage ?? image}`} alt="" loading="lazy" />
              <span>{t(title)}</span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

export function EasyCycle({ locale = "en-US", investor }: ChapterProps & { locale?: OurSolutionLocale }) {
  const t = translate(locale);
  const Label = investor ? "small" : "p";
  return (
    <>
      <div className="hn-copy">
        <Label className="hn-eyebrow">EASYCYCLE</Label>
        <h2 id="easycycle-title">{investor ? t("A record that follows the material.") : t("Connecting upstream liability with downstream benefit.")}</h2>
        {investor ? (
          <p className="hn-body">{t("A solar farm owner needs proof of where retired panels went. A manufacturer needs to verify the origin and quality of the material it buys. EasyCycle links collection, processing, and delivery records so both parties can review the same batch history. These records can support audits, environmental reporting, and digital product passports.")}</p>
        ) : (
          <>
            <p className="hn-body">{t("{0} can build public trust by showing what their recycling fees paid for. EasyCycle records where materials went and estimates emissions savings. If a carbon program verifies those savings and issues credits, owners could sell them to help cover recycling costs.", <strong>{t("Solar farm owners")}</strong>)}</p>
            <p className="hn-body">{t("{0} can use EasyCycle’s batch records to show buyers consistent quality across deliveries and win repeat orders.", <strong>{t("Recyclers")}</strong>)}</p>
            <p className="hn-body">{t("{0} can give customers a reason to choose their brand. By combining EasyCycle’s material history with production records, they can show how much of a product came from retired solar panels.", <strong>{t("Manufacturers")}</strong>)}</p>
          </>
        )}
        <div className="hn-links">
          {!investor && <Link href="/recycling/">{t("Request Recycling Service {0}", <Arrow />)}</Link>}
          <Link href={localHref(locale, "/easycycle/")}>{t("Explore EasyCycle {0}", <Arrow />)}</Link>
        </div>
      </div>
      <div className={investor ? undefined : "hn-visual"}>
        <img className="hn-phones" src="/images/easycycle-phones-hd.webp" alt={t("EasyCycle screens for requesting solar panel recycling, tracing a batch and reviewing its carbon footprint")} />
      </div>
    </>
  );
}
