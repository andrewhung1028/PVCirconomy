import s from "./supply.module.css";

export function Offtake() {
  return <div className={s.visual}>
    <div className={s.title}>3 materials. 1 buyer.</div>
    <div className={s.note}>Potential routes for batches that meet specifications</div>
    <div className={s.hub}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M31 16.7C40 16.7 35 50 47 50M31 50H47M31 83.3C40 83.3 35 50 47 50" />
        <path d="M51 50C64 50 59 16.7 69 16.7M51 50H69M51 50C64 50 59 83.3 69 83.3" />
      </svg>
      <div>
        {[["eva","EVA"],["backsheet","Backsheets"],["cells","Cell powder"]].map(([key,name])=>
          <div key={key}><img loading="lazy" alt="" src={`/images/pvc-material-${key}.webp`}/>{name}</div>)}
      </div>
      <strong><img loading="lazy" src="/images/pv-infinity.svg" alt=""/>PV Circonomy</strong>
      <div>
        <div>Foam producers</div>
        <div>Plastics processors</div>
        <div>Metal refiners</div>
      </div>
    </div>
    <div className={s.note}>Each material stays separate. One buyer can take all three under the agreed specifications.</div>
  </div>;
}

export function SilverLoad() {
  return <div className={s.visual}>
    <div className={s.title}>96% less weight</div>
    <div className={s.note}>Material containing 1 kg of silver, before refining</div>
    <div className={s.load}>
      <div>Shredded fragments · 0.06% silver</div>
      <strong>1,667 kg</strong>
      <div className={s.bags} aria-hidden="true">{Array.from({length:24},(_,i)=><i key={i}/>)}</div>
    </div>
    <div className={s.load}>
      <div>PV Circulator cell powder · 1.4% silver</div>
      <strong>71 kg</strong>
      <div className={s.bags} aria-hidden="true"><i /></div>
    </div>
    <div className={s.note}>Each full symbol represents about 71.4 kg. These reference concentrations describe contained silver. Actual recovery and freight costs vary.</div>
  </div>;
}

export function Expansion() {
  return <div className={s.visual}>
    <div className={s.title}>6,410 panels a week</div>
    <div className={s.note}>Incoming supply needed for one 100 MW/year line at 300 W per panel</div>
    <img className={s.machine} loading="lazy" src="/images/pvc-machine.webp" alt="Modular PV Circulator line" />
    <div className={s.branch}>
      <div><b>California</b>PV Circonomy operates the site and processes panels.</div>
      <div><b>Partner site</b>The local operator invests in the line, secures permits and sources panels.</div>
    </div>
    <div className={s.note}>About 333,333 panels per year over 52 weeks. This scenario assumes a steady supply of retired panels.</div>
  </div>;
}

export function Footprints() {
  return <div className={s.visual}>
    <div className={s.title}>1/12 the area</div>
    <div className={s.note}>Reference equipment area compared with shredding</div>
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
    <div className={s.note}>Squares show relative area. The 40 m² comparison allowance differs from the 32.65 m² Basic machine body. A working site also needs clearance and storage.</div>
    <a href="/solutions/">Compare methods and sources →</a>
  </div>;
}

export function Milestones() {
  return <div className={s.visual}>
    <img className={s.line} loading="lazy" src="/images/home-circulator.webp" alt="The mechanical separation line inside PV Circulator" />
    <div className={s.timeline}>
      <div><b>2022</b>Researchers at National University of Tainan founded TSGC to build PV Circulator.</div>
      <div><b>2024</b>PV Circulator received CES Innovation Awards recognition.</div>
      <div><b>Today</b>PV Circonomy operates a commercial recycling facility in Menifee, California.</div>
    </div>
  </div>;
}
