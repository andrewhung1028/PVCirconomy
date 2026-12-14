"use client";

import { useState } from "react";
import s from "./line-tour.module.css";

export function LineTour() {
  const [error, setError] = useState(false);

  return (
    <figure className={s.tour}>
      {error ? (
        <img src="/images/home-circulator.webp" alt="Inside PV Circulator at the milling station" />
      ) : (
        <video
          controls
          playsInline
          preload="none"
          aria-label="PV Circulator Premium. 30-second 3D animation of all seven stations."
          src="/videos/pv-circulator-premium-3d.mp4"
          poster="/images/pv-circulator-premium-tour.webp"
          onError={() => setError(true)}
          onEnded={({ currentTarget }) => currentTarget.load()}
        >
          <track default kind="captions" srcLang="en" label="English" src="/videos/pv-circulator-premium-3d.vtt" />
        </video>
      )}
      <figcaption><strong>PV Circulator Premium</strong></figcaption>
    </figure>
  );
}
