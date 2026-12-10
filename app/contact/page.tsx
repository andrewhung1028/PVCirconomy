import localFont from "next/font/local";
import { PublicHeader } from "../components/public-header";
import { ContactForm } from "../components/contact-form";
import "../components/review-home.css";
import styles from "../about-us/about-us.module.css";

const manrope = localFont({ src: "../../public/fonts/Manrope-Variable.ttf", weight: "300 800", display: "swap" });

export const metadata = {
  title: "Contact | PV Circonomy",
  description: "Contact PV Circonomy about recycling, equipment, investment or partnership.",
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const topic = (await searchParams).topic ?? "general";
  return (
    <div className={`${manrope.className} pv-review pv-light-nav ${styles.page}`}>
      <a className="pv-skip" href="#contact-title">Skip to contact</a>
      <PublicHeader />
      <main>
        <article className={styles.article} aria-labelledby="contact-title">
          <h1 id="contact-title">Contact</h1>
          <p>Send an inquiry to PV Circonomy. This form records your message directly. For an equipment configuration and quotation, you can also use the online inquiry on the PV Circulator specification.</p>
          <ContactForm topic={topic} />
        </article>
      </main>
    </div>
  );
}
