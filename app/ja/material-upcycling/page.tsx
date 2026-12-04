import { buildMetadata } from "@/lib/seo/metadata";
import { upcyclingPageJa } from "../../components/unified-page-data";
import { UnifiedPageRoute } from "../../components/unified-page-route";

export const metadata = buildMetadata("/material-upcycling/", "ja-JP", {
  title: "材料のアップサイクル | PV Circonomy",
  description: upcyclingPageJa.hero.description,
});

export default function Page() {
  return <UnifiedPageRoute {...upcyclingPageJa} />;
}
