import Link from "next/link";
import { processGuide, processPath, type ProcessGuide } from "../../lib/process-guide";
import { publicSolutionMarketForPage, type OurSolutionLocale } from "../../lib/our-solution/market";
import { PublicHeader } from "./public-header";
import { Download } from "./process-entry";
import "./marketing.css";
import "./review-home.css";
import s from "./process-guide.module.css";

function PanelLayers({ guide }: { guide: ProcessGuide }) {
  // Exploded view of the panel itself. Both encapsulant layers surround the cells.
  return <figure className={s.layers}>
    <svg viewBox="0 0 620 350" role="img" aria-label={[guide.layerCaption, ...guide.layers].join(", ")}>
      <defs>
        <linearGradient id="pvGlass" x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#a8cbd3" stopOpacity=".65"/><stop offset=".55" stopColor="#edf6f7" stopOpacity=".82"/>
          <stop offset="1" stopColor="#bbd7de" stopOpacity=".65"/>
        </linearGradient>
        <linearGradient id="pvSilicon" x2="1" y2="1">
          <stop stopColor="#344e6b"/><stop offset=".6" stopColor="#122a46"/><stop offset="1" stopColor="#416189"/>
        </linearGradient>
        <pattern id="pvGrid" width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M3 1H27L29 3V27L27 29H3L1 27V3Z" fill="url(#pvSilicon)" />
          <path d="M1 5H29M1 10H29M1 15H29M1 20H29M1 25H29" stroke="#b8d5f4" strokeWidth=".45" />
          <path d="M9 0V30M21 0V30" stroke="#d9b581" strokeWidth="1.2" />
        </pattern>
        <path id="pvSheet" d="M15 79 290 9 407 67 132 137Z"/>
      </defs>
      <g stroke="#9fa9ad" strokeDasharray="3 5" fill="none">
        <path d="M15 79v195M290 9v195M407 67v195M132 137v195"/>
      </g>
      <path d="M15 274 132 332 407 262v6L132 338 15 280Z" fill="#a7b1b5"/>
      <use href="#pvSheet" y="195" fill="#fdfdfb" stroke="#77858d" strokeWidth="1.5"/>
      <use href="#pvSheet" y="151" fill="#e5e8e1" stroke="#949e9a"/>
      <use href="#pvSheet" y="105" fill="#b8c4d3" stroke="#657888" strokeWidth="3"/>
      <rect width="360" height="180" transform="matrix(.763889 -.194444 .65 .322222 15 184)" fill="url(#pvGrid)"/>
      <use href="#pvSheet" y="59" fill="#fff" fillOpacity=".72" stroke="#95a6a6"/>
      <path d="M15 79 132 137 407 67v7L132 144 15 86Z" fill="#7ba7b1"/>
      <use href="#pvSheet" fill="url(#pvGlass)" stroke="#82aab3" strokeWidth="1.5"/>
      <path d="m77 64 65-17 145 51-65 16zm77-20 14-4 145 51-14 4z" fill="white" fillOpacity=".52"/>
      {[67,126,172,262].map((y,i) => <g key={y}>
        <path d={`M390 ${y+4}H446`} stroke="#646c71" strokeWidth="1.3"/>
        <circle cx="390" cy={y+4} r="4.5" fill="#f4c526" stroke="#151719"/>
        <text x="456" y={y+10} fontSize="18" fill="currentColor">{guide.layers[i]}</text>
      </g>)}
      <path d="M390 222h38v-92" fill="none" stroke="#646c71" strokeWidth="1.3"/>
      <circle cx="390" cy="222" r="4.5" fill="#f4c526" stroke="#151719"/>
    </svg>
    <figcaption>{guide.layerCaption}</figcaption>
  </figure>;
}

function PageMark({ guide, page }: { guide: ProcessGuide; page: number }) {
  return <div className={s.printMark}>
    <div><img src="/images/pv-infinity.svg" alt="" width="31" height="16" /> PV Circonomy</div>
    <span>{guide.title}　 ·　 {page} / 2</span>
  </div>;
}

export async function ProcessReader({ locale, searchParams }: {
  locale: OurSolutionLocale; searchParams: Promise<{market?: string}>;
}) {
  const market = publicSolutionMarketForPage((await searchParams).market, locale);
  const guide = processGuide(locale, market);
  return <div className="pc-site pv-review pv-shell pv-support-page" lang={locale}>
    <PublicHeader locale={locale} solutionMarket={market} languagePath={processPath} solid />
    <main className={s.reader}>
      <article className="pc-wrap">
        <nav className={s.toolbar} aria-label={guide.audience}>
          <Link href={guide.support}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M19 10H2m7-7-7 7 7 7"/>
            </svg>
            {guide.audience}
          </Link>
          <Download guide={guide} />
        </nav>
        <div className={s.sheet}>
          <PageMark guide={guide} page={1} />
          <div className={s.intro}>
            <div>
              <h1>{guide.title}</h1>
              <p>{guide.lead}</p>
            </div>
            <PanelLayers guide={guide}/>
          </div>
          <div className={s.preparation}>
            <h2>{guide.startTitle}</h2>
            <div>
              <p>{guide.start}</p>
              <p><strong>{guide.early}</strong> {guide.earlyItems}</p>
            </div>
          </div>
          <section className={s.routes}>
            <h2>{guide.routesTitle}</h2>
            <table>
              <thead><tr>{guide.columns.map(title => <th key={title} scope="col">{title}</th>)}</tr></thead>
              <tbody>{guide.rows.map(([panel, step, destination], i) =>
                <tr key={panel}>
                  <th scope="row">{panel}</th>
                  <td>{step}</td>
                  <td><a href={i === 0 ? "#standard" : "#plus"}>{destination}
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                      <path d="M8 1v13m-5-5 5 5 5-5"/>
                    </svg>
                  </a></td>
                </tr>)}</tbody>
            </table>
            <p>{guide.scope}</p>
          </section>
        </div>
        <div className={s.sheet}>
          <PageMark guide={guide} page={2} />
          <h2 className={s.outputs}>{guide.outputsTitle}</h2>
          {guide.lines.map(line => <section className={s.line} key={line.id} id={line.id} tabIndex={-1}>
            <div>
              <h3>{line.title}</h3>
              <p>{line.text}</p>
              <figure>
                <img src={"/images/" + line.photo} alt="" />
                <figcaption>{line.caption}</figcaption>
              </figure>
            </div>
            <dl>{line.items.map(([material, detail]) => <div key={material}>
              <dt><strong>{material}</strong></dt><dd>{detail}</dd>
            </div>)}</dl>
          </section>)}
          <div className={s.printFoot}>www.pvcirconomy.com/support/ <span>business@pvcirconomy.com</span></div>
        </div>
        <div className={s.end}><Link className="pc-text-link" href={guide.contact}>{guide.ask}<span aria-hidden="true"> →</span></Link><Download guide={guide} /></div>
      </article>
    </main>
  </div>;
}
