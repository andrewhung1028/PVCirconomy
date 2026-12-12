"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { LegalLinks } from "./legal-links";
import styles from "./site-footer.module.css";

export function SiteFooter() {
  const pathname = usePathname();
  const footer = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!footer.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      document.documentElement.classList.toggle("pv-footer-visible", entry.isIntersecting);
    });
    observer.observe(footer.current);
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("pv-footer-visible");
    };
  }, [pathname]);
  if (/^\/(admin|settings|api)(\/|$)/.test(pathname)) return null;

  const prefix = pathname.match(/^\/(ja|zh)(?=\/|$)/)?.[0] ?? "";
  const t = (en: string, zh: string, ja: string) => prefix === "/zh" ? zh : prefix === "/ja" ? ja : en;
  const groups = [
    [t("Business", "業務服務", "事業内容"), [
      [t("Recycling", "回收服務", "リサイクル"), "/"],
      ["PV Circulator", prefix + "/pv-circulator/"],
      ["EasyCycle", prefix + "/easycycle/"],
    ]],
    [t("Learn more", "深入瞭解", "詳しく見る"), [
      [t("About us", "關於我們", "会社概要"), "/about-us/"],
      [t("Solutions", "解決方案", "ソリューション"), prefix + "/solutions/"],
      [t("Material upcycling", "材料升級再造", "素材のアップサイクル"), prefix + "/material-upcycling/"],
    ]],
    [t("Resources", "資源", "関連情報"), [
      [t("Support", "支援中心", "サポート"), prefix + "/support/"],
      [t("Business case", "投資試算", "事業試算"), prefix + "/business-case/"],
      [t("Contact us", "聯絡我們", "お問い合わせ"), "mailto:sales@pvcirconomy.com"],
    ]],
  ] as const;

  const linkedin = "https://www.linkedin.com/company/99040528/";

  return (
    <footer ref={footer} className={styles.footer} lang={prefix === "/zh" ? "zh-TW" : prefix === "/ja" ? "ja" : "en"}>
      <div className={styles.columns}>
        <a className={styles.brand} href="/"><img src="/images/pv-infinity.svg" alt="" />PV Circonomy</a>
        {groups.map(([heading, links]) => (
          <nav key={heading} aria-label={heading}>
            <strong>{heading}</strong>
            {links.map(([name, href]) => <a key={name} href={href}>{name}</a>)}
          </nav>
        ))}
        <div className={styles.social}>
          <strong>{t("Weekly updates on LinkedIn", "LinkedIn 每週動態", "LinkedIn 週間ニュース")}</strong>
          <p>{t("Read our weekly posts on solar panel recycling and PV Circulator.", "每週分享太陽能板回收與 PV Circulator 的最新消息。", "太陽光パネルのリサイクルと PV Circulator の最新情報を毎週お届けします。")}</p>
          <a href={linkedin + "posts/"} target="_blank" rel="noopener noreferrer">
            {t("View LinkedIn posts", "查看 LinkedIn 貼文", "LinkedIn の投稿を見る")}
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 14 14 2M3 2h11v11" stroke="currentColor" strokeWidth="1.5"/></svg>
          </a>
        </div>
      </div>
      <div className={styles.bottom}>
        <span lang="en">© {new Date().getFullYear()} PV Circonomy. All rights reserved.</span>
        <LegalLinks />
        <a className={styles.linkedin} href={linkedin} target="_blank" rel="noopener noreferrer" aria-label="PV Circonomy on LinkedIn">
          <svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor" aria-hidden="true">
            <path d="M20.45 20.45H16.9v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.42v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.26 2.37 4.26 5.46zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/>
          </svg>
        </a>
      </div>
    </footer>
  );
}
