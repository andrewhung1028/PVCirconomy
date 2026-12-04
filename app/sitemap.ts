import type { MetadataRoute } from "next";
import { englishPages, languageAlternates, localizedPages, ourSolutionLocales, publicUrl } from "@/lib/seo/urls";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...englishPages.map(path => ({ url: publicUrl(path) })),
    ...localizedPages.flatMap(path =>
      ourSolutionLocales.map(locale => ({
        url: publicUrl(path, locale),
        alternates: { languages: languageAlternates(path) },
      })),
    ),
  ];
}
