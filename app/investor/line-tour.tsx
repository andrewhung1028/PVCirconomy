"use client";

import { translate, type OurSolutionLocale } from "../../lib/i18n/narrative";
import { useState } from "react";
import s from "./line-tour.module.css";

export function LineTour({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const [error, setError] = useState(false);

  return (
    <figure className={s.tour}>
      {error ? (
        <img src="/images/home-circulator.webp" alt={t("Inside PV Circulator at the milling station")} />
      ) : (
        <video
          controls
          playsInline
          preload="none"
          aria-label={t("PV Circulator Premium. 30-second 3D animation of all seven stations.")}
          src="/videos/pv-circulator-premium-3d.mp4"
          poster="/images/pv-circulator-premium-tour.webp"
          onError={() => setError(true)}
          onEnded={({ currentTarget }) => currentTarget.load()}
        >
          <track default={locale === "en-US"} kind="captions" srcLang="en" label={t("English")} src="/videos/pv-circulator-premium-3d.vtt" />
          <track default={locale === "zh-TW"} kind="captions" srcLang="zh-TW" label="繁體中文" src="/videos/pv-circulator-premium-3d.zh.vtt" />
          <track default={locale === "ja-JP"} kind="captions" srcLang="ja" label="日本語" src="/videos/pv-circulator-premium-3d.ja.vtt" />
        </video>
      )}
      <figcaption><strong>PV Circulator Premium</strong></figcaption>
    </figure>
  );
}
