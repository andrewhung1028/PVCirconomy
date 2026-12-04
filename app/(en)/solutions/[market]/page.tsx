import { buildMetadata } from "@/lib/seo/metadata";
import { OurSolution } from "@/app/components/our-solution";
import { publicSolutionMarkets, type PublicSolutionMarket } from "@/lib/our-solution/market";
import { unavailableSolutionMarket } from "@/app/components/market-solution-preview";
import { UnifiedPageRoute } from "@/app/components/unified-page-route";
import { loadSolutionView } from "@/server/our-solution/public-view";

export const metadata = buildMetadata("/solutions/", "en-US", {
  title: "Solar panel recycling solutions | PV Circonomy",
  description: "Explore PV Circulator layer separation, solar panel recycling by market, and material traceability through EasyCycle.",
});
export const revalidate = 300;
export const dynamicParams = false;
export function generateStaticParams() {
  return publicSolutionMarkets.map(market => ({ market }));
}

export default async function SolutionsPage({ params }: { params: Promise<{ market: PublicSolutionMarket }> }) {
  const { market } = await params;
  const view = await loadSolutionView(market);
  if (!view) return <UnifiedPageRoute {...unavailableSolutionMarket(market, "en-US")} />;

  return <OurSolution key={market} {...view} />;
}
