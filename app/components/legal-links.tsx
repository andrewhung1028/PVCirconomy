import styles from "./legal.module.css";

export function LegalLinks() {
  return (
    <nav aria-label="Legal" className={styles.links} lang="en">
      <a href="/privacy-policy/">Privacy Policy</a>
      <a href="/cookie-policy/">Cookie Policy</a>
      <a href="/terms-and-conditions/">Terms and Conditions</a>
    </nav>
  );
}
