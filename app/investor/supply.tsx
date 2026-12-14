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

export function Expansion() {
  return <div className={s.visual}>
    <img className={s.machine} loading="lazy" src="/images/pvc-deploy-onsite.webp" alt="Illustration of a PV Circulator line set up beside a solar farm" />
    <div className={s.note}>Illustrative on-site deployment</div>
    <div className={s.branch}>
      <div><b>Deployable today</b>PV Circulator is compact and modular. Installation and decommissioning each take one day, excluding transport between sites.</div>
      <div><b>Mobile model planned</b>We plan to house PV Circulator Basic in a container with fold-out sides to simplify setup between projects.</div>
    </div>
    <details id="advantage">
      <summary>Deployment assumptions and equipment comparison</summary>
      <p><a href="https://www.linkedin.com/feed/update/urn:li:activity:7536988144127168512/">PV Circonomy’s feeder example</a> assumes 15–20 years between major replacements. Actual timing depends on each owner’s plans. When estimating annual output, allow for travel, setup, and gaps between projects.</p>
      <div className={s.branch}>
        <div><b>100 MW target</b>About 333,333 panels at 300 W each over 52 weeks, or about 6,410 panels a week across all sites.</div>
        <div><b>101 MW capacity</b>336,960 panels per year at one per minute, running 24 hours a day, five days a week at 90% uptime.</div>
      </div>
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
