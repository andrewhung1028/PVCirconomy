import styles from "../components/legal.module.css";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.page}>
      <header>
        <a href="/"><img alt="" src="/images/pv-infinity.svg" />PV Circonomy</a>
      </header>
      <main>{children}</main>
    </div>
  );
}
