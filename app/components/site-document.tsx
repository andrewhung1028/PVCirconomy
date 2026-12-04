import type { ReactNode } from "react";
import { OrganizationJsonLd } from "@/lib/seo/json-ld";
import { PublicSectionScroll } from "./public-section-scroll";
import { PublicWebAnalytics } from "./public-web-analytics";
import "../globals.css";

export function SiteDocument({ lang, children }: { lang: "en" | "ja" | "zh-TW"; children: ReactNode }) {
  return <html lang={lang}><body><PublicSectionScroll />{children}<PublicWebAnalytics /><OrganizationJsonLd /></body></html>;
}
