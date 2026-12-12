import styles from "../components/legal.module.css";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.page}>
      <header>
        <a href="/"><img alt="" src="/images/pv-infinity.svg" />PV Circonomy</a>
      </header>
      <main>
        {children}
        <h2>Contact and updates</h2>
        <p>Email <a href="mailto:sales@pvcirconomy.com">sales@pvcirconomy.com</a> with questions or requests. We publish revisions on this page and update the date above.</p>
      </main>
    </div>
  );
}
