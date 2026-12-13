import s from "./cycle.module.css";

const stages = [
  ["Renewable energy", "Solar panels generate clean power.", "#216bb2", "M290 162Q400 86 510 162"],
  ["Recycling & recovery", "PV Circulator separates retired panels.", "#cb3658", "M645 266Q680 340 645 414"],
  ["High-value reuse", "Buyers turn recovered materials into new products.", "#087653", "M510 520Q400 596 290 520"],
  ["Carbon reduction", "Reusing materials can lower a product’s carbon footprint.", "#b7570c", "M155 414Q120 340 155 266"],
];

export function SolarCycle() {
  return <div className={s.cycle}>
    <div className={s.center}>Solar Circular<br/>Economy<span>Enabling a Sustainable Future</span></div>
    <svg viewBox="0 0 800 680" fill="none" aria-hidden="true">
      {stages.map(([name,,color,path],i)=><g key={name}>
        <defs>
          <marker id={`cycle-tip-${i}`} markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto">
            <path d="M0 0L4 2 0 4Z" fill={color}/>
          </marker>
        </defs>
        <path d={path} strokeWidth="6" stroke={color} markerEnd={`url(#cycle-tip-${i})`}/>
      </g>)}
    </svg>
    {stages.map(([title,description,color])=><div className={s.stage} key={title}>
      <strong style={{backgroundColor:color}}>{title}</strong>
      <span>{description}</span>
      <div className={s.art} />
    </div>)}
  </div>;
}
