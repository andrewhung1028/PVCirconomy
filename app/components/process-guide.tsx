import Link from "next/link";
import { processPath } from "../../lib/process-guide-entry";
import { processGuide, guidePageCount, type ProcessGuide } from "../../lib/process-guide";
import { publicSolutionMarketForPage, type OurSolutionLocale } from "../../lib/our-solution/market";
import { PublicHeader } from "./public-header";
import { RecyclingFlow } from "./recycling-flow";
import { Download } from "./process-entry";
import "./marketing.css";
import "./review-home.css";
import s from "./process-guide.module.css";

function PanelLayers({ guide, doubleGlass = false }: { guide: ProcessGuide; doubleGlass?: boolean }) {
  // Exploded view of the panel itself. Both encapsulant layers surround the cells.
  const prefix = doubleGlass ? "double" : "single";
  const title = doubleGlass ? guide.doubleGlass : guide.singleGlass;
  const labels = [...guide.layers];
  if (doubleGlass) labels[3] = guide.rearGlass;
  const glass = `url(#${prefix}-glass)`;
  const sheet = "#" + prefix + "-sheet";
  return <figure className={s.layers}>
    <figcaption>{title}</figcaption>
    <svg viewBox="0 0 640 350" role="img" aria-label={[title, ...labels].join(", ")}>
      <defs>
        <linearGradient id={prefix + "-glass"} x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="#a8cbd3" stopOpacity=".65"/><stop offset=".55" stopColor="#edf6f7" stopOpacity=".82"/>
          <stop offset="1" stopColor="#bbd7de" stopOpacity=".65"/>
        </linearGradient>
        <linearGradient id={prefix + "-silicon"} x2="1" y2="1">
          <stop stopColor="#344e6b"/><stop offset=".6" stopColor="#122a46"/><stop offset="1" stopColor="#416189"/>
        </linearGradient>
        <pattern id={prefix + "-grid"} width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M3 1H27L29 3V27L27 29H3L1 27V3Z" fill={`url(#${prefix}-silicon)`} />
          <path d="M1 5H29M1 10H29M1 15H29M1 20H29M1 25H29" stroke="#b8d5f4" strokeWidth=".45" />
          <path d="M9 0V30M21 0V30" stroke="#d9b581" strokeWidth="1.2" />
        </pattern>
        <path id={prefix + "-sheet"} d="M15 79 290 9 407 67 132 137Z"/>
      </defs>
      <g stroke="#9fa9ad" strokeDasharray="3 5" fill="none">
        <path d="M15 79v195M290 9v195M407 67v195M132 137v195"/>
      </g>
      <path d="M15 274 132 332 407 262v8L132 340 15 282Z" fill={doubleGlass ? "#58919f" : "#a7b1b5"}/>
      <use href={sheet} y="195" fill={doubleGlass ? glass : "#fdfdfb"} stroke={doubleGlass ? "#58919f" : "#77858d"} strokeWidth="1.5"/>
      {doubleGlass && <path d="M15 274 290 204 407 262 132 332Z" fill="#74c1d4" fillOpacity=".24"/>}
      <use href={sheet} y="151" fill="#e5e8e1" stroke="#949e9a"/>
      <use href={sheet} y="105" fill="#b8c4d3" stroke="#657888" strokeWidth="3"/>
      <rect width="360" height="180" transform="matrix(.763889 -.194444 .65 .322222 15 184)" fill={`url(#${prefix}-grid)`}/>
      <use href={sheet} y="59" fill="#fff" fillOpacity=".72" stroke="#95a6a6"/>
      <path d="M15 79 132 137 407 67v7L132 144 15 86Z" fill="#7ba7b1"/>
      <use href={sheet} fill={glass} stroke="#82aab3" strokeWidth="1.5"/>
      <path d="m77 64 65-17 145 51-65 16zm77-20 14-4 145 51-14 4z" fill="white" fillOpacity=".52"/>
      {[67,126,172,262].map((y,i) => <g key={y}>
        <path d={`M390 ${y+4}H446`} stroke="#646c71" strokeWidth="1.3"/>
        <circle cx="390" cy={y+4} r="4.5" fill="#f4c526" stroke="#151719"/>
        <text x="456" y={y+10} fontSize="20" fill="currentColor">{labels[i]}</text>
      </g>)}
      <path d="M390 222h38v-92" fill="none" stroke="#646c71" strokeWidth="1.3"/>
      <circle cx="390" cy="222" r="4.5" fill="#f4c526" stroke="#151719"/>
    </svg>
  </figure>;
}

// The archived PLUS drawing has a different length. Show only the two
// projected envelopes, to scale, using the same dimensions as the planning table.
function PlusOutline({ mm, title }: { mm: number[]; title: string }) {
  const [length, width, height] = mm;
  const x = length + 1340;
  const label = (n: number) => n.toLocaleString("en-US");
  return <svg role="img" aria-label={title} viewBox={`-230 -770 ${x + width + 1120} ${height + 1020}`}>
    <defs>
      <marker id="dimension-tip" viewBox="0 0 10 6" markerWidth="10" markerHeight="6" refX="0" refY="3" orient="auto-start-reverse">
        <path d="M10 0 0 3 10 6Z" fill="currentColor"/>
      </marker>
    </defs>
    {[{ start: 0, span: length }, { start: x, span: width }].map(({ start, span }) =>
      <g key={start} transform={`translate(${start} 0)`}>
        <rect width={span} height={height} fill="#f5f5f2" stroke="#151719" strokeWidth="28"/>
        <path d={`M0 -28V-395M${span} -28V-395M0 -335H${span}`} stroke="currentColor" strokeWidth="10"/>
        <path d={`M0 -335H${span}`} stroke="currentColor" strokeWidth="13" markerStart="url(#dimension-tip)" markerEnd="url(#dimension-tip)"/>
        <text x={span / 2} y="-425" textAnchor="middle" fill="currentColor" fontSize="235">{label(span)}</text>
      </g>)}
    <g transform={`translate(${x + width} 0)`}>
      <path d={`M28 0H524M28 ${height}H524`} stroke="currentColor" strokeWidth="10"/>
      <path d={`M450 0V${height}`} stroke="currentColor" strokeWidth="13" markerStart="url(#dimension-tip)" markerEnd="url(#dimension-tip)"/>
      <text transform={`translate(765 ${height/2}) rotate(-90)`} textAnchor="middle" fill="currentColor" fontSize="235">{label(height)}</text>
    </g>
  </svg>;
}

function EquipmentViews({ guide }: { guide: ProcessGuide }) {
  return <section className={s.equipment} id="equipment" aria-labelledby="equipment-title">
    <h2 className={s.outputs} id="equipment-title">{guide.equipmentTitle}</h2>
    <section className={s.tool} id="jb-removal-tool">
      <div>
        <h3>JB Removal Tool</h3>
        <strong>{guide.toolKind}</strong>
        <p>{guide.toolUse}</p>
      </div>
      <figure>
        <img src="/images/pvc-function-01.webp" alt="" />
        <figcaption>{guide.toolPhoto}</figcaption>
      </figure>
    </section>
    <p className={s.basis}>{guide.drawingNote}</p>
    {guide.models.map(model => {
      const plus = model.key === "plus";
      const title = [model.label, guide.views, model.drawingSize].join(" · ");
      const id = "drawing-" + model.key;
      return <section key={id} className={s.model}>
        <div className={s.modelHeading}>
          <h3>{model.label}</h3>
          <strong>{model.drawingSize}</strong>
        </div>
        <p>{guide.modelDetails[model.key]}</p>
        <figure>
          <figcaption>
            <span>{guide.views}{plus && " · " + guide.outline}</span>
            <label className={s.zoom}>
              <input type="checkbox" aria-controls={id} />
              <span>{guide.enlarge}</span><span>{guide.shrink}</span>
            </label>
          </figcaption>
          <div className={s.drawing} id={id} tabIndex={0} role="group" aria-label={title}>
            {plus ? <PlusOutline mm={model.mm} title={title}/> :
              <img src={`/images/pvc_specs_${model.key}.png`} alt={title}/>}
          </div>
        </figure>
      </section>;
    })}
  </section>;
}

function FlowChart({ guide, locale }: { guide: ProcessGuide; locale: OurSolutionLocale }) {
  return <section className={s.flow} id="flow" aria-label={guide.flowTitle}>
    <div className={s.flowHeading}>
      <h1>{guide.title}</h1>
      <label className={s.zoom}>
        <input type="checkbox" aria-controls="chart-view" />
        <span>{guide.zoom}</span>
        <span>{guide.shrink}</span>
      </label>
    </div>
    <figure className={s.chart} id="chart-view" tabIndex={0} aria-label={guide.flowTitle}>
      <RecyclingFlow locale={locale} title={guide.flowTitle}/>
    </figure>
    <div className={s.references}>
      <a href="#equipment">{guide.equipmentTitle} <span aria-hidden="true">↓</span></a>
      {guide.routes.map((title, i) =>
        <a key={title} href={"#" + guide.lines[i].id}>{title} <span aria-hidden="true">↓</span></a>)}
    </div>
    <details className={s.transcript}>
      <summary>{guide.textView}</summary>
      <ol>{guide.steps.map(([title, text]) => <li key={title}><strong>{title}</strong> {text}</li>)}</ol>
      {guide.panels.map(([title, text]) => <p key={title}><strong>{title}</strong> {text}</p>)}
    </details>
    <p className={s.limits}>{guide.fit}</p>
  </section>;
}

function SitePlan({ guide }: { guide: ProcessGuide }) {
  const [infeed, work, outfeed, aisle] = guide.zones;
  const premium = guide.models.find(model => model.label === "Premium")!;
  return <figure className={s.plan}>
    <div className={s.floor}>
      <div>
        <svg aria-hidden="true" viewBox="0 0 92 65" fill="none" stroke="currentColor" strokeWidth="1.6">
          {[40, 23, 6].map(y => <g key={y} transform={`translate(8 ${y})`}>
            <rect width="76" height="13" fill="#f5f5f2"/>
            <path d="M0 6.5h76M15 0v13M30 0v13M45 0v13M60 0v13" strokeWidth="1"/>
          </g>)}
          <path d="M3 59h86M10 59v5m70-5v5M46 59v5" strokeWidth="3"/>
        </svg>
        <b>{infeed}</b>
      </div>
      <div className={s.zone}>
        <b>{work} · {premium.area}</b>
        <div className={s.machine}>PV Circulator Premium</div>
        <span>{premium.operating}</span>
      </div>
      <div>
        <svg aria-hidden="true" viewBox="0 0 92 65" fill="none" stroke="currentColor" strokeWidth="1.6">
          {[4, 35, 66].map(x => <g key={x} transform={`translate(${x} 3)`}>
            <rect width="22" height="56" />
            <path d="M4 4h14v48H4zM4 25h14M4 29h14" fill="#f5f5f2"/>
          </g>)}
        </svg>
        <b>{outfeed}</b>
      </div>
    </div>
    <div className={s.aisle}>{aisle}</div>
    <figcaption>{guide.planCaption}</figcaption>
  </figure>;
}

function Planning({ guide }: { guide: ProcessGuide }) {
  return <section className={s.planning} id="site-planning" aria-labelledby="planning-title">
    <h2 id="planning-title" className={s.outputs}>{guide.planTitle}</h2>
    <p>{guide.planIntro}</p>
    <SitePlan guide={guide}/>
    <table>
      <thead><tr>{guide.headings.map(title => <th key={title} scope="col">{title}</th>)}</tr></thead>
      <tbody>{guide.models.map(model => <tr key={model.label}>
        <th scope="row">{model.label}</th>
        <td data-label={guide.headings[1]}><div>{model.dimensions}<br/>{model.footprint}</div></td>
        <td data-label={guide.headings[2]}><div>{model.operating}<br/><strong>{model.area}</strong></div></td>
        <td data-label={guide.headings[3]}>{model.power}</td>
        <td data-label={guide.headings[4]}>{model.air}</td>
      </tr>)}</tbody>
    </table>
    <p className={s.planNote}>{guide.note}</p>
    <h3>{guide.utilitiesTitle}</h3>
    <dl>{guide.utilities.map(([item, text]) => <div key={item}>
      <dt><strong>{item}</strong></dt><dd>{text}</dd>
    </div>)}</dl>
    <p className={s.siteCheck}>{guide.siteCheck}</p>
  </section>;
}

function PageMark({ guide, page }: { guide: ProcessGuide; page: number }) {
  return <div className={s.printMark}>
    <div><img src="/images/pv-infinity.svg" alt="" width="31" height="16" /> PV Circonomy</div>
    <span>{guide.title}　 ·　 {page} / {guidePageCount}</span>
  </div>;
}

export async function ProcessReader({ locale, searchParams }: {
  locale: OurSolutionLocale; searchParams: Promise<{market?: string}>;
}) {
  const market = publicSolutionMarketForPage((await searchParams).market, locale);
  const guide = processGuide(locale, market);
  return <div className={`pc-site pv-review pv-shell pv-support-page ${s.readerPage}`} lang={locale}>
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
          <FlowChart guide={guide} locale={locale}/>
        </div>
        <div className={s.sheet}>
          <PageMark guide={guide} page={2} />
          <section id="panel-layers" aria-labelledby="layer-title">
            <h2 className={s.outputs} id="layer-title">{guide.layerCaption}</h2>
            <div className={s.intro}>
              <div>
                <p>{guide.construction}</p>
                <p>{guide.backsheetHistory}</p>
                <p>{guide.lead}</p>
                <p>{guide.scope}</p>
              </div>
              <div className={s.views}>
                <PanelLayers guide={guide}/>
                <PanelLayers guide={guide} doubleGlass/>
              </div>
            </div>
          </section>
        </div>
        <div className={s.sheet}>
          <PageMark guide={guide} page={3} />
          <EquipmentViews guide={guide}/>
        </div>
        <div className={s.sheet}>
          <PageMark guide={guide} page={4} />
          <h2 className={s.outputs}>{guide.outputsTitle}</h2>
          <p className={s.basis}>{guide.basis}</p>
          <div className={s.early}><strong>{guide.early}</strong><p>{guide.earlyItems}</p></div>
          {guide.lines.map(line => <section className={s.line} key={line.id} id={line.id} tabIndex={-1}>
            <div>
              <h3>{line.title}</h3>
              <p>{line.text}</p>
              <figure>
                <img src={"/images/" + line.photo} alt="" />
                <figcaption>{line.caption}</figcaption>
              </figure>
            </div>
            <dl>{line.items.map(([material, grade, detail]) => <div key={material}>
              <dt><strong>{material}</strong><span>{grade}</span></dt><dd>{detail}</dd>
            </div>)}</dl>
          </section>)}
        </div>
        <div className={s.sheet}>
          <PageMark guide={guide} page={5} />
          <Planning guide={guide}/>
          <div className={s.printFoot}>www.pvcirconomy.com/support/ <span>business@pvcirconomy.com</span></div>
        </div>
        <div className={s.end}><Link className="pc-text-link" href={guide.contact}>{guide.ask}<span aria-hidden="true"> →</span></Link><Download guide={guide} /></div>
      </article>
    </main>
  </div>;
}
