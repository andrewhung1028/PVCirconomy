import { buildMetadata } from "@/lib/seo/metadata";
import { SupportPage } from "../../components/support-page";
import { publicSolutionMarketForPage } from "../../../lib/our-solution/market";

export const metadata = buildMetadata("/support/", "ja-JP", {
  title: "設備サポート | PV Circonomy",
  description: "PV Circulator の仕様、見積もり、設置計画、研修、保守や予備部品に関するよくある質問をご覧ください。",
});

export default async function Page({ searchParams }: { searchParams: Promise<{ market?: string }> }) {
  const locale = "ja-JP";
  const market = publicSolutionMarketForPage((await searchParams).market, locale);
  return <SupportPage locale={locale} market={market} />;
}
