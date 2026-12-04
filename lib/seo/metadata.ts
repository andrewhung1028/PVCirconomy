import type { Metadata } from "next";
import type { OurSolutionLocale } from "@/lib/our-solution/market";
import { socialImages, socialImageSize } from "./social-images";
import { languageAlternates, ourSolutionLocales, publicUrl, siteName, siteOrigin, type PublicPage } from "./urls";

const ogLocales = { "en-US": "en_US", "ja-JP": "ja_JP", "zh-TW": "zh_TW" } as const;

export function buildMetadata(
  path: PublicPage,
  locale: OurSolutionLocale,
  { title, description }: { title: string; description: string },
): Metadata {
  const canonical = publicUrl(path, locale);
  const languages = languageAlternates(path);
  const socialImage = path === "/pv-circulator/" || path === "/business-case/" ? socialImages[path] : socialImages.default;
  const image = {
    url: `${siteOrigin}/og/${socialImage.file}`,
    ...socialImageSize,
    alt: `${siteName} — ${socialImage.lines.join(" ")}`,
  };

  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      type: "website",
      siteName,
      title,
      description,
      url: canonical,
      locale: ogLocales[locale],
      alternateLocale: languages ? ourSolutionLocales.filter(language => language !== locale).map(language => ogLocales[language]) : undefined,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
