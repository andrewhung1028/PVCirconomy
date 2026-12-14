import s from "./supply.module.css";

const history = [
  ["Solar farm", "easycycle-retired-panels.webp", "The owner schedules collection.", "Site, panel count, and pickup date"],
  ["Local recycler", "easycycle-menifee.webp", "PV Circulator separates the cells from the glass.", "Batch weight and processing history"],
  ["PV Circonomy", "pvc-material-cells.webp", "We combine cell powder of the same grade.", "Source batches and quality checks"],
  ["Refiner", "materials/05_high_purity_silver_recovery.png", "The buyer checks the shipment against the order.", "Delivery receipt and silver assay"],
];

export function BatchHistory() {
  return <div className={s.visual}>
    <ol className={s.history}>
      {history.map(([who, image, action, record]) =>
        <li key={who}>
          <img loading="lazy" src={"/images/" + image} alt="" />
          <div><b>{who}</b>{action}<span>{record}</span></div>
        </li>
      )}
    </ol>
    <details>
      <summary>View a sample 1 MW batch record</summary>
      <p>At pickup, about 3,333 panels rated at 300 W and weighing 20 kg each total 66.7 metric tons. At 99.3% recovery by weight, the model yields about 66.2 metric tons across all recovered materials.</p>
      <p>For each shipment, the recycler records its weight, batch IDs, and recipient. The refiner reports the measured silver content. This example illustrates the process. Actual records depend on measurements and delivery documents.</p>
    </details>
  </div>;
}

export function Expansion() {
  return <div className={s.visual}>
    <div className={s.title}>6,410 panels a week</div>
    <div className={s.note}>Average deliveries for a 100 MW annual processing target</div>
    <img className={s.machine} loading="lazy" src="/images/pvc-deploy-onsite.webp" alt="Illustration of a PV Circulator line set up beside a solar farm" />
    <div className={s.note}>Illustrative on-site deployment</div>
    <div className={s.branch}>
      <div><b>100 MW target</b>About 333,333 panels per year at 300 W each, spread over 52 weeks.</div>
      <div><b>101 MW capacity</b>336,960 panels per year at one per minute, running 24 hours a day, five days a week at 90% uptime.</div>
    </div>
    <details id="advantage">
      <summary>Compare equipment space, energy, and staffing</summary>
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
    </details>
  </div>;
}

export function Milestones() {
  return <div className={s.visual}>
    <img className={s.line} loading="lazy" src="/images/home-circulator.webp" alt="The mechanical separation line inside PV Circulator" />
    <div className={s.timeline}>
      <div><b>2022</b>TSGC, PV Circonomy’s parent company, began turning the research into industrial equipment.</div>
      <div><b>2024</b>PV Circulator received CES Innovation Awards recognition.</div>
      <div><b>Today</b>PV Circonomy operates a commercial recycling facility in Menifee, California.</div>
    </div>
  </div>;
}
