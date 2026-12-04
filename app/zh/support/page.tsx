import { buildMetadata } from "@/lib/seo/metadata";
import { SupportPage } from "../../components/support-page";
import { publicSolutionMarketForPage } from "../../../lib/our-solution/market";

export const metadata = buildMetadata("/support/", "zh-TW", {
  title: "設備與回收支援 | PV Circonomy",
  description: "查詢 PV Circulator 設備規格、線上詢價、安裝培訓、維護零件及回收服務的常見問題。",
});

export default async function Page({ searchParams }: { searchParams: Promise<{ market?: string }> }) {
  const locale = "zh-TW";
  const market = publicSolutionMarketForPage((await searchParams).market, locale);
  return <SupportPage locale={locale} market={market} />;
}
