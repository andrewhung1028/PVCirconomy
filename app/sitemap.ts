import { publicRecyclingEstimates } from "../lib/recycling-availability";
import { materials } from "./material-upcycling/materials";
import type { MetadataRoute } from "next";

const origin = "https://www.pvcirconomy.com";
const localized = ["", "investor", "solutions", "pv-circulator", "business-case", "business-case/methodology", "easycycle", "material-upcycling", "support", "support/manuals"];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...materials.map(({ slug }) => ({ url: `${origin}/material-upcycling/${slug}/` })),
    ...["/recycling/", "/privacy-policy/", "/cookie-policy/", "/terms-and-conditions/", "/about-us/", "/mission/", "/shop/", ...(publicRecyclingEstimates ? ["/recycling-estimate/"] : [])].map(path => ({ url: origin + path })),
    ...localized.flatMap(slug => {
      const path = slug ? slug + "/" : "";
      const languages = {
        "en-US": origin + "/" + path,
        "ja-JP": origin + "/ja/" + path,
        "zh-TW": origin + "/zh/" + path,
      };
      return Object.values(languages).map(url => ({ url, alternates: { languages } }));
    }),
  ];
}
