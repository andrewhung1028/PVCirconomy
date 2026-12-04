import { buildMetadata } from "@/lib/seo/metadata";
import { easyCyclePageJa } from "../../components/unified-page-data";
import { UnifiedPageRoute } from "../../components/unified-page-route";

export const metadata = buildMetadata("/easycycle/", "ja-JP", {
  title: "EasyCycle リサイクルパスポート | PV Circonomy",
  description: easyCyclePageJa.hero.description,
});

export default function Page() {
  return <UnifiedPageRoute {...easyCyclePageJa} />;
}
