"use client";

import { translate, type OurSolutionLocale } from "../../lib/i18n/narrative";
import { useEffect, useState, type ReactNode } from "react";
import s from "./us-fees.module.css";

export function EconomicsViews({ locale, revenue, fees }: { revenue: ReactNode; fees: ReactNode } & { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const [showFees, setShowFees] = useState(false);

  useEffect(() => {
    function followLink() {
      if (location.hash === "#economic-advantage") setShowFees(true);
      if (location.hash === "#economics") setShowFees(false);
    }
    followLink();
    window.addEventListener("hashchange", followLink);
    return () => window.removeEventListener("hashchange", followLink);
  }, []);

  return <div className={s.scenarios} id="economic-advantage">
    <div className={s.selector} role="group" aria-label={t("Equipment buyer scenarios")}>
      <button type="button" aria-pressed={!showFees} aria-controls="gross-revenue" onClick={() => setShowFees(false)}>{t("Gross revenue")}</button>
      <button type="button" aria-pressed={showFees} aria-controls="ebitda-by-fee" onClick={() => setShowFees(true)}>{t("EBITDA by fee")}</button>
    </div>
    <div id="gross-revenue" hidden={showFees}>{revenue}</div>
    <div id="ebitda-by-fee" hidden={!showFees}>{fees}</div>
  </div>;
}
