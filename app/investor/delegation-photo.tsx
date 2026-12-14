import { translate, type OurSolutionLocale } from "../../lib/i18n/narrative";
import s from "./delegation-photo.module.css";

export function DelegationPhoto({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const src = "/images/cfee-taiwan-visit.jpg";
  return (
    <>
      <a className={s.original} href={src} target="_blank" rel="noopener noreferrer"
        aria-label={t("Open the full-size photo of the CFEE visit to Taiwan in a new tab")}>
        <img width={2016} height={1258} src={src} loading="lazy" alt={t("CFEE delegates and the PV Circonomy team in front of the PV Circulator line in Taiwan.")} />
      </a>
      <figcaption className={s.caption}>{t("Delegates from the California Foundation on the Environment and the Economy (CFEE) visit PV Circonomy in Taiwan.")}</figcaption>
    </>
  );
}
