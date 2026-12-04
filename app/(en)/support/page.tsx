import { buildMetadata } from "@/lib/seo/metadata";
import { SupportPage } from "@/app/components/support-page";
import { publicSolutionMarketForPage } from "@/lib/our-solution/market";

export const metadata = buildMetadata("/support/", "en-US", {
  title: "Equipment and recycling support | PV Circonomy",
  description: "Find answers about PV Circulator specifications, equipment quotations, installation, maintenance, and recycling service requests.",
});

export default async function Page({ searchParams }: { searchParams: Promise<{ market?: string }> }) {
  const locale = "en-US";
  const market = publicSolutionMarketForPage((await searchParams).market, locale);
  return <SupportPage locale={locale} market={market} />;
}
