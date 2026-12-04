import { buildMetadata } from "@/lib/seo/metadata";
import { publicSolutionMarketForPage } from "@/lib/our-solution/market";
import Calculator from "@/app/business-case/calculator";
import localFont from "next/font/local";
import { loadMasterData } from "@/lib/business-case/master-data";
import "@/app/business-case/calculator.css";

export const metadata = buildMetadata("/business-case/", "en-US", {
  title: "PV recycling business case calculator | PV Circonomy",
  description: "Compare the operating costs, annual EBITDA, and payback period of in-house solar panel recycling using your monthly panel volume and regional assumptions.",
});

export const dynamic = "force-dynamic";
const manrope = localFont({ src: "../../../public/fonts/Manrope-Variable.ttf", weight: "300 800", display: "swap" });

export default async function Page({ searchParams }: {
  searchParams: Promise<{ market?: string; region?: string; fee?: string; compare?: string; panelsPerMonth?: string | string[] }>;
}) {
  const [data, { region, market, panelsPerMonth, fee, compare }] = await Promise.all([loadMasterData(), searchParams]);
  return <div className={manrope.className}><div className="bc-calculator"><Calculator key={JSON.stringify([market, region, panelsPerMonth, fee, compare])} sourceLabel={data.source} initialFee={fee} initialComparison={compare} initialRegion={region} initialMonthlyVolume={typeof panelsPerMonth === "string" ? panelsPerMonth : undefined} requestedMarket={market || !region ? publicSolutionMarketForPage(market, "en-US") : undefined} /></div></div>;
}
