import type { ReactNode } from "react";
import s from "./charts.module.css";

function Steps({rows}: {rows: [string,string][]}) {
  return <ol className={s.steps}>{rows.map(([label, value], i) =>
    <li key={label}><span aria-hidden="true">{String(i+1).padStart(2,"0")}</span>
      <div><strong>{label}</strong><div>{value}</div></div>
    </li>
  )}</ol>;
}

function Matrix({rows}: {rows:string[][]}) {
  const [head,...body] = rows;
  return <table className={s.matrix}>
    <thead><tr>{head.map(label=><th key={label} scope="col">{label}</th>)}</tr></thead>
    <tbody>{body.map(([key,...values])=><tr key={key}><th scope="row">{key}</th>
      {values.map((value,i)=><td key={i}>{value}</td>)}</tr>)}</tbody>
  </table>;
}

function Merge({inputs,output}: {inputs:string[];output:string}) {
  return <div className={s.merge}>
    <div>{inputs.map(item=><strong key={item}>{item}</strong>)}</div>
    <svg viewBox="0 0 600 140" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M100 0V18Q100 60 142 60H458Q500 60 500 18V0M300 0V130" />
      <path d="M288 117L300 131L312 117" strokeWidth="4"/>
    </svg>
    <b>{output}</b>
  </div>;
}

function Bars({rows}: {rows:[string,number,string][]}) {
  const max = Math.max(...rows.map(row=>row[1]));
  return <div className={s.bars}>{rows.map(([label,value,unit])=>
    <div key={label}>
      <div>{label}</div><strong>{value.toLocaleString("en-US")} {unit}</strong>
      <div className={s.track}><div style={{width:(100*value/max)+"%"}}/></div>
    </div>)}</div>;
}

const charts = {
  overview: ["The solar panel lifecycle", <>
    <img src="/images/les-mees-solar-panels.webp" alt="Rows of solar panels at Les Mées" />
    <div className={s.flow}><b>Solar power</b> → <b>Panel retirement</b> → <b>Material recovery</b></div>
  </>],
  notice: ["Access to company information", <Steps rows={[
    ["Public information","Mission, technology and plans"],
    ["Request for materials","Organization and area of interest"],
    ["Review","Identity verification and confidentiality agreement if needed"],
    ["Document access","Approved materials only"],
  ]}/>],
  profile: ["How the business earns revenue", <Matrix rows={[
    ["Activity","Customer","Revenue source"],
    ["Recycling","Panel owners","Processing fees"],
    ["Equipment","Local recyclers","PV Circulator sales"],
    ["Offtake","Industrial buyers","Potential repeat material sales"],
  ]}/>],
  mission: ["The material cycle", <Merge inputs={["Retired panels","Separation technology","Industrial demand"]} output="Recovered materials for new products"/>],
  opportunity: ["Global installed solar capacity", <Bars rows={[
    ["Reference capacity",2.2,"TW"],["2050 projection",20.1,"TW"],
  ]}/>],
  platform: ["From collection to reuse", <Steps rows={[
    ["Collect","Retired panels"],["Separate","Glass, cells, metals and polymers"],["Sell","Qualifying material batches"],["Transform","New materials and energy applications under development"],["Trace","Origin and destination records across all stages"],
  ]}/>],
  performance: ["PV Circulator specifications", <div className={s.metrics}>
    {Object.entries({"99.3%":"Material recovery by weight",">99%":"Glass purity","1 panel/min":"Rated throughput","<1 kWh":"Electricity per panel"}).map(([v,k])=><div key={v}><strong>{v}</strong>{k}</div>)}
  </div>],
  process: ["Mechanical separation", <>
    <img loading="lazy" src="/images/home-circulator.webp" alt="PV Circulator separation equipment" />
    <div className={s.flow}><b>Intact panel</b> → <b>Layer separation</b> → <b>Clean fractions</b></div>
  </>],
  economics: ["Annual capacity per line · modeled", <Bars rows={[
    ["Scheduled capacity at rated speed",374400,"panels"],["At 90% uptime",336960,"panels"],
  ]}/>],
  offtake: ["Offtake coverage", <Matrix rows={[
    ["Market","Qualifying materials","Glass"],
    ["United States","Supported","Supported"],["Australia","Supported","—"],["European Union","Supported","—"],["United Kingdom","Supported","—"],["Canada","Supported","—"],["Japan","Supported","—"],
  ]}/>],
  materials: ["Development pipeline", <Matrix rows={[
    ["Input","Application","Status"],["Glass","Pozzolan","In development"],["Cell powder","Silver and hydrogen","In development"],["EVA","Foam","In development"],["Silicon or glass","Silicates for carbon capture","Planning"],
  ]}/>],
  reef: ["Research concept · no active trial", <>
    <img loading="lazy" src="/images/materials/09_silicates_carbon_sequestration.png" alt="Aerial view of a rocky coastline" />
    <div className={s.flow}><b>Silicon or glass</b> → <b>Sodium silicate</b> → <b>Potential water treatment</b></div>
  </>],
  equipment: ["Panel compatibility", <>
    <img loading="lazy" src="/images/pvc-machine.webp" alt="PV Circulator recycling line" />
    <Matrix rows={[["Configuration","Panel type"],["PV Circulator","Intact modules"],["With PLUS","Broken or glass-glass modules"]]}/>
  </>],
  scale: ["Pooling supply across sites", <Merge inputs={["Recycler A","Recycler B","Recycler C"]} output="Combined shipments to industrial buyers"/>],
  roadmap: ["Operating and planned markets", <div className={s.map}>
    <img loading="lazy" src="/images/home-footprint.svg" alt="World map" />
    <span>California<br/>Operating</span><span>Australia<br/>Planned 2027</span>
  </div>],
  people: ["From research to deployment", <Steps rows={[
    ["Research","National University of Tainan"],["2022","Research team founds TSGC"],["Industrial equipment","PV Circulator"],["Commercial recycling","California operations"],
  ]}/>],
  principles: ["Operating priorities", <Matrix rows={[
    ["Principle","Measure"],["Economics","Cost and value per panel"],["Quality","Material purity"],["Traceability","Origin and destination"],["Transparency","Commercial or research status"],
  ]}/>],
  uncertainty: ["Indicators for due diligence", <Matrix rows={[
    ["Question","Evidence to review"],["Utilization","Monthly receipts and production logs"],["Equipment adoption","Orders and commissioning records"],["Material sales","Accepted volumes and net proceeds"],["Market risk","Supply contracts and resale prices"],
  ]}/>],
  definitions: ["Measurement basis", <Matrix rows={[
    ["Metric","Numerator","Denominator"],["Recovery rate","Recovered mass","Input panel mass"],["Throughput","Panels processed","Minutes of operation"],["Energy per panel","Process electricity","Panels processed"],
  ]}/>],
  inquiry: ["Request and review process", <Steps rows={[
    ["Send a request","Organization and investment questions"],["Personal review","Scope and relevant information"],["Confidentiality","Agreement where required"],["Follow-up","Relevant materials and discussion"],
  ]}/>],
  closing: ["Regional project assessment", <Merge inputs={["Panel supply","Local processing costs","Buyer demand"]} output="Regional recycling business case"/>],
} satisfies Record<string,[string,ReactNode]>;

export type ChartId = keyof typeof charts;
export function Chart({id}: {id:ChartId}) {
  const [heading,graphic] = charts[id];
  return <figure className={s.figure}><figcaption>{heading}</figcaption>{graphic}</figure>;
}
