import { translate, localHref, type OurSolutionLocale } from "../../lib/i18n/narrative";
import { MobileFilm } from "./mobile-film";
import s from "./supply.module.css";

export function BatchHistory({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const stakeholders = [
    [t("Solar farm owner"), "easycycle-retired-panels.webp", t("Owners can show auditors how many panels the recycler received from their site."), t("Pickup date, panel count, and recycler’s receipt")],
    [t("Local recycler"), "easycycle-menifee.webp", t("Recyclers can trace a quality complaint to specific batches and check how each one was processed."), t("Batch IDs, weights, and processing history")],
    [t("Refiner"), "materials/05_high_purity_silver_recovery.png", t("Refiners can match test results to a shipment and check whether the cell powder meets the agreed silver grade."), t("Shipment ID, source batches, and silver assay")],
    [t("Material user"), "easycycle-footwear.webp", t("Manufacturers can trace each batch to its source and show how much recycled material went into a product."), t("Material lot ID, supplier receipt, and production records")],
  ];
  return <div className={s.visual}>
    <ul className={s.history}>
      {stakeholders.map(([who, image, benefit, record]) =>
        <li key={who}>
          <img loading="lazy" src={"/images/" + image} alt="" />
          <div><b>{who}</b>{benefit}<span>{record}</span></div>
        </li>
      )}
    </ul>
    <details>
      <summary>{t("View a sample 1 MW batch record")}</summary>
      <small>{t("EasyCycle example")}</small>
      <h4>{t("Tracking one megawatt of retired panels")}</h4>
      <p>{t("At pickup, about 3,333 panels rated at 300 W and weighing 20 kg each total 66.7 metric tons. At 99.3% recovery by weight, the model yields about 66.2 metric tons across all recovered materials.")}</p>
      <p>{t("The recycler records the weight, batch IDs, and recipient of each shipment. For cell powder, the refiner links its silver assay to the shipment ID. For a potential footwear order, the sole manufacturer would record how much of each EVA lot it used in a production run.")}</p>
    </details>
  </div>;
}

export function FeederWaves({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  return <div className={s.waves}>
    <div className={s.note}>{t("One California feeder · Illustrative timeline")}</div>
    <svg viewBox="0 -18 600 232" role="img" aria-label={t("One California feeder. The California Solar Initiative starts in 2007. With an assumed panel life of 15–20 years, farms could repower in 2027 and again in 2047.")}>
      <path d="M300 19V7H317 M483 7H500V19 M1 167H596l-9 -7m9 7-9 7" fill="none" stroke="#727b82" strokeWidth="1.6" />
      <text x="400" y="7" dominantBaseline="central">{t("15–20 years")}</text>
      <g>
        <text x="100" y="89">{t("Build-out")}</text>
        <path d="M6 166C47 166 54 105 100 105S153 166 194 166" fill="#cbe8bb" stroke="#36811d" strokeWidth="2.5" />
        <path d="M100 97V172" fill="none" stroke="#50585c" strokeWidth="1.6" strokeDasharray="4 4" />
        <text x="100" y="201">2007</text>
      </g>
      <g>
        <text x="300" y="73">{t("Repowering")}</text>
        <path d="M206 166C271 166 271 89 300 89S329 166 394 166" fill="#a3d487" stroke="#36811d" strokeWidth="2.5" />
        <text x="300" y="201">2027</text>
      </g>
      <g>
        <text x="500" y="57">{t("Next wave")}</text>
        <path d="M406 166C488 166 481 73 500 73S512 166 594 166" fill="#f4c52624" stroke="#ad7d00" strokeWidth="2.8" strokeDasharray="7 5" />
        <text x="500" y="201">2047</text>
      </g>
    </svg>
  </div>;
}

export function Expansion({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  return <div className={s.visual}>
    <MobileFilm locale={locale} />
    <div className={s.branch}>
      <div>{t("{0}PV Circulator is compact and modular. Installation and decommissioning each take one day, excluding transport between sites.", <b>{t("Deployable today")}</b>)}</div>
      <div>{t("{0}We will begin deploying PV Circulator Mobile in the United States in Q3 2027. Its container opens on both sides to simplify on-site setup.", <b>PV Circulator Mobile</b>)}</div>
    </div>
    <details id="advantage">
      <summary>{t("Compare equipment footprint, electricity use, and staffing")}</summary>
      <small>{t("Recycling methods")}</small>
      <h3>{t("What does each process require?")}</h3>
      <div className={s.squares}>
        {[[480,t("Shredding")],[160,t("Thermal processing")],[40,"PV Circulator"]].map(([area,name])=>
          <div key={area}><div><i style={{width:Math.sqrt(Number(area)/480)*100+"%"}} /></div>
            <strong>{t("{0} m²", area)}</strong>{name}
          </div>)}
      </div>
      <div className={s.branch}>
        <div>{t("{0}vs. 5 for shredding and 2.67 for thermal processing.", <b>{t("<1 kWh per panel")}</b>)}</div>
        <div>{t("{0}vs. 7 for shredding and 5 for thermal processing.", <b>{t("3 people per shift")}</b>)}</div>
      </div>
      <div className={s.note}>{t("The 40 m² comparison allowance is one-twelfth the area of the shredding equipment. The Basic machine body occupies 32.65 m². A working site also needs clearance and storage.")}</div>
      <a href={localHref(locale, "/solutions/")}>{t("Compare methods and sources →")}</a>
    </details>
  </div>;
}
