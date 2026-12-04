import { localizedPublicPath, ourSolutionLocales, type OurSolutionLocale } from "@/lib/our-solution/market";

export const siteOrigin = "https://www.pvcirconomy.com";
export const siteName = "PV Circonomy";

export const localizedPages = [
  "/solutions/",
  "/pv-circulator/",
  "/business-case/",
  "/business-case/methodology/",
  "/easycycle/",
  "/material-upcycling/",
  "/support/",
] as const;

export const englishPages = [
  "/",
  "/about-us/",
  "/circular-products/",
  "/discover/",
  "/methodology/",
  "/mission/",
  "/our-approach/",
  "/recycling-estimate/",
  "/shop/",
] as const;

type LocalizedPage = typeof localizedPages[number];
export type PublicPage = LocalizedPage | typeof englishPages[number];

export function publicUrl(path: PublicPage, locale: OurSolutionLocale = "en-US") {
  return siteOrigin + localizedPublicPath(locale, path);
}

export function languageAlternates(path: PublicPage) {
  if (!localizedPages.some(page => page === path)) return undefined;

  return {
    "en-US": publicUrl(path),
    "ja-JP": publicUrl(path, "ja-JP"),
    "zh-TW": publicUrl(path, "zh-TW"),
    "x-default": publicUrl(path),
  };
}

export { ourSolutionLocales };
