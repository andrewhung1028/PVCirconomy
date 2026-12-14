import { FeederTimeline } from "./feeder-timeline";
import s from "./supply.module.css";

const stakeholders = [
  ["Solar farm owner", "easycycle-retired-panels.webp", "Owners can show auditors how many panels the recycler received from their site.", "Pickup date, panel count, and recycler’s receipt"],
  ["Local recycler", "easycycle-menifee.webp", "Recyclers can trace a quality complaint to specific batches and check how each one was processed.", "Batch IDs, weights, and processing history"],
  ["Refiner", "materials/05_high_purity_silver_recovery.png", "Refiners can match test results to a shipment and check whether the cell powder meets the agreed silver grade.", "Shipment ID, source batches, and silver assay"],
  ["Footwear brand", "easycycle-footwear.webp", "A brand could trace the EVA in a running shoe’s midsole back to its source and check the recycled content.", "EVA lot ID, supplier receipt, and production records"],
];

export function BatchHistory() {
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
      <summary>View a sample 1 MW batch record</summary>
      <p>At pickup, about 3,333 panels rated at 300 W and weighing 20 kg each total 66.7 metric tons. At 99.3% recovery by weight, the model yields about 66.2 metric tons across all recovered materials.</p>
      <p>The recycler records the weight, batch IDs, and recipient of each shipment. For cell powder, the refiner links its silver assay to the shipment ID. For a potential footwear order, the sole manufacturer would record how much of each EVA lot it used in a production run.</p>
    </details>
  </div>;
}

export function FeederWaves() {
  return <div className={s.waves}>
    <svg viewBox="0 0 600 158" role="img" aria-label="Illustrative timeline. Feeder B has a retirement wave during the 15–20 years between two major waves on Feeder A.">
      <path d="M74 34V17H218 M382 17H526V34 M1 151H596l-9 -7m9 7-9 6" fill="none" stroke="#727b82" strokeWidth="1.5" />
      <text x="300" y="24">15–20 years</text>
      <g className={s.waveA}>
        <text x="74" y="64">Feeder A</text>
        <path d="M2 150C45 150 45 78 74 78S103 150 146 150" fill="#a3d487" stroke="#36811d" strokeWidth="2.5" />
      </g>
      <g className={s.waveB}>
        <text x="240" y="64">Feeder B</text>
        <path d="M168 150C211 150 211 78 240 78S269 150 312 150" fill="#f4c526" stroke="#bc8f00" strokeWidth="2.5" />
      </g>
      <text x="526" y="64">Feeder A</text>
      <path d="M454 150C497 150 497 78 526 78S555 150 598 150" fill="none" stroke="#36811d" strokeWidth="2.5" strokeDasharray="6 5" />
    </svg>
  </div>;
}

export function Expansion() {
  return <div className={s.visual}>
    <FeederTimeline />
    <div className={s.branch}>
      <div><b>Deployable today</b>PV Circulator is compact and modular. Installation and decommissioning each take one day, excluding transport between sites.</div>
      <div><b>Mobile model planned</b>We plan to house PV Circulator Basic in a container with fold-out sides to simplify setup between projects.</div>
    </div>
    <details id="advantage">
      <summary>Compare equipment footprint, electricity use, and staffing</summary>
      <div className={s.squares}>
        {[[480,"Shredding"],[160,"Thermal processing"],[40,"PV Circulator"]].map(([area,name])=>
          <div key={area}><div><i style={{width:Math.sqrt(Number(area)/480)*100+"%"}} /></div>
            <strong>{area} m²</strong>{name}
          </div>)}
      </div>
      <div className={s.branch}>
        <div><b>&lt;1 kWh per panel</b>vs. 5 for shredding and 2.67 for thermal processing.</div>
        <div><b>3 people per shift</b>vs. 7 for shredding and 5 for thermal processing.</div>
      </div>
      <div className={s.note}>The 40 m² comparison allowance is one-twelfth the area of the shredding equipment. The Basic machine body occupies 32.65 m². A working site also needs clearance and storage.</div>
      <a href="/solutions/">Compare methods and sources →</a>
    </details>
  </div>;
}
