import type { Metadata } from "next";
import Link from "next/link";
import { PublicHeader } from "../components/public-header";
import "../components/review-home.css";
import styles from "./about-us.module.css";

const description = "PV Circonomy's purpose is to accelerate the renewable energy transition.";

export const metadata: Metadata = {
  title: "About us | PV Circonomy",
  description,
};

export default function AboutUsPage() {
  return (
    <div className={`pv-review pv-light-nav ${styles.page}`}>
      <a className="pv-skip" href="#about-us-title">Skip to About us</a>
      <PublicHeader />

      <main>
        <article className={styles.article} aria-labelledby="about-us-title">
          <h1 id="about-us-title">About us</h1>

          <h2>Vision</h2>
          <p>{description}{" "}We believe solar photovoltaics, which draws energy directly from the sun, is the most efficient renewable energy we have. But solar's story is only half written. By solving the problem of <strong>end-of-life (EoL) solar panels</strong>, we can take the transition further.</p>
          <p>Every panel that harvests the sun will one day retire. If the solar industry cannot handle its own end of life, its promise of clean energy is incomplete. A clean beginning with a wasteful ending is not a circle. It is a line.</p>

          <h2>Mission</h2>
          <blockquote className={styles.quote}>PV Circonomy's mission is to turn EoL solar panels into the resources for the next generation of renewable energy, without environmental impact and with real economic incentive.</blockquote>

          <h2>Values</h2>
          <p>Regulation can require recycling, but only economic value creates the motivation to sustain it. Without economics, there is no circular economy.</p>
          <p>The problem was never the materials. It was that they could not be separated cleanly enough to keep their value. Shredding produces mixed fragments. <strong>Clean separation produces resources.</strong></p>

          <h2>Material upcycling</h2>
          <p>Hydrogen, silver and sodium silicate from recovered silicon and glass.</p>
          <p>Along the way, we recognized that a retired solar panel is not waste but one of the most promising resource streams of the coming decades. From first principles, a panel is simply glass, silicon, silver, aluminum, copper and polymers: materials refined at great energy cost and still intact at the end of the panel's life.</p>
          <p>Glass, about 70% of a panel's weight, can be cleaned to a grade fit to return to glass products. Low-impurity silicon powder can produce hydrogen and yield recovered silver. By-products can help clean water and store carbon. That hydrogen can feed on-site fuel cells, with no compression or storage, working alongside solar to generate power off-peak and bring renewable energy closer to baseload. Through PV Circulator, every material not only carries a detailed record of where it came from and where it went, but also makes solar recycling more valuable. A retired panel becomes material, and energy, for the next generation of renewable power.</p>
          <p>PV Circonomy was founded to complete this mission. We believe the end of a solar panel should be the beginning of renewable energy's next chapter: <span className={styles.slogan}>make recycling clear, keep solar circular, and accelerate the renewable energy transition</span>.</p>

          <figure className={styles.machine}>
            <img src="/images/pvc-machine.webp" width={1536} height={1014} alt="PV Circulator industrial solar panel recycling line" />
          </figure>

          <h2>Research</h2>
          <p>PV Circonomy's research collaboration is with National University of Tainan (國立臺南大學). PV Circulator takes crystalline-silicon panels apart layer by layer, without chemicals, heat or process water, and preserves the physical properties of each material as much as possible. Because solar panels last for decades, the materials inside them at retirement differ little from the day they were made.</p>

          <section className={styles.inquiry} aria-labelledby="investment-title">
            <h2 id="investment-title">Investment and partnership</h2>
            <p>For an investment or partnership inquiry, contact PV Circonomy directly.</p>
            <Link className="pv-button" href="/contact/?topic=investment">Investment inquiry</Link>
            {" "}
            <Link className="pv-button" href="/contact/?topic=partnership">Partnership inquiry</Link>
          </section>
        </article>
      </main>
    </div>
  );
}
