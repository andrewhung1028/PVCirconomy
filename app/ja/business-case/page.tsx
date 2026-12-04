import { buildMetadata } from "@/lib/seo/metadata";
import { publicSolutionMarketForPage } from "../../../lib/our-solution/market";
import Calculator from "../../business-case/calculator";
import { loadMasterData } from "../../../lib/business-case/master-data";
import "../../business-case/calculator.css";


export const dynamic = "force-dynamic";
export const metadata = buildMetadata("/business-case/", "ja-JP", {
  title: "事業収支シミュレーター | PV Circonomy",
  description: "太陽光パネルの処理条件を入力し、年間収支と投資回収期間を比較できます。",
});

export default async function Page({ searchParams }: {
  searchParams: Promise<{ market?: string; region?: string; fee?: string; compare?: string; panelsPerMonth?: string | string[] }>;
}) {
  const [data, { market, region, panelsPerMonth, fee, compare }] = await Promise.all([loadMasterData(), searchParams]);
  return (
    <div lang="ja">
      <div className="bc-calculator bc-calculator-ja">
        <Calculator key={JSON.stringify([market, region, panelsPerMonth, fee, compare])} sourceLabel={data.source} initialFee={fee} initialComparison={compare} locale="ja-JP" initialRegion={region} initialMonthlyVolume={typeof panelsPerMonth === "string" ? panelsPerMonth : undefined} requestedMarket={market || !region ? publicSolutionMarketForPage(market, "ja-JP") : undefined} />
      </div>
    </div>
  );
}
