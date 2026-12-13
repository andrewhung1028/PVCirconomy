import { materials } from "./material-upcycling/materials";
import type { MetadataRoute } from "next";

const origin = "https://www.pvcirconomy.com";
const localized = ["solutions", "pv-circulator", "business-case", "business-case/methodology", "easycycle", "material-upcycling", "support", "support/manuals"];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...materials.map(({ slug }) => ({ url: `${origin}/material-upcycling/${slug}/` })),
    ...["/", "/recycling/", "/investors/", "/privacy-policy/", "/cookie-policy/", "/terms-and-conditions/", "/about-us/", "/mission/", "/shop/", "/recycling-estimate/"].map(path => ({ url: origin + path })),
    ...localized.flatMap(path => {
      const languages = {
        "en-US": origin + "/" + path + "/",
        "ja-JP": origin + "/ja/" + path + "/",
        "zh-TW": origin + "/zh/" + path + "/",
      };
      return Object.values(languages).map(url => ({ url, alternates: { languages } }));
    }),
  ];
}
