"use client";

import { useEffect, useState, type ReactNode } from "react";
import s from "./us-fees.module.css";

export function EconomicsViews({ revenue, fees }: { revenue: ReactNode; fees: ReactNode }) {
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
    <div className={s.selector} role="group" aria-label="Equipment buyer scenarios">
      <button type="button" aria-pressed={!showFees} aria-controls="gross-revenue" onClick={() => setShowFees(false)}>Gross revenue</button>
      <button type="button" aria-pressed={showFees} aria-controls="ebitda-by-fee" onClick={() => setShowFees(true)}>EBITDA by fee</button>
    </div>
    <div id="gross-revenue" hidden={showFees}>{revenue}</div>
    <div id="ebitda-by-fee" hidden={!showFees}>{fees}</div>
  </div>;
}
