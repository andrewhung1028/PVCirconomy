import s from "./cycle.module.css";

const stages = [
  "Renewable energy",
  "Recycling & recovery",
  "High-value reuse",
  "Carbon reduction",
];

export function SolarCycle() {
  return <div className={s.cycle}>
    <div className={s.center}>Solar circular<br/>economy</div>
    <svg viewBox="0 0 800 680" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <defs>
        <marker id="cycle-tip" markerWidth="9" markerHeight="12" refX="8" refY="6" orient="auto">
          <path d="M2 1L8 6 2 11" strokeWidth="1.2"/>
        </marker>
      </defs>
      <g markerEnd="url(#cycle-tip)">
        <path d="M302 116Q400 71 498 116"/>
        <path d="M638 278Q662 337 638 396"/>
        <path d="M498 531Q400 576 302 531"/>
        <path d="M162 396Q138 337 162 278"/>
      </g>
    </svg>
    {stages.map((stage,index)=><div className={s.stage} key={stage}>
      <div className={s.art} />
      <span>0{index+1}</span> {stage}
    </div>)}
  </div>;
}
