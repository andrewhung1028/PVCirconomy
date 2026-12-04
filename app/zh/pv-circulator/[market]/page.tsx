import { buildMetadata } from "@/lib/seo/metadata";
import { ProductJsonLd } from "@/lib/seo/json-ld";
import { publicSolutionMarkets, type PublicSolutionMarket } from "../../../../lib/our-solution/market";
import { loadPVCirculatorReference } from "../../../components/pv-circulator-route-data";
import copy from "../../../../lib/i18n/pv-circulator-zh.json";
import { PVCirculatorPage } from "../../../components/pv-circulator-page";

export const revalidate = 300;
export const dynamicParams = false;
export function generateStaticParams() {
  return publicSolutionMarkets.map(market => ({ market }));
}
const pageCopy = {
  title: copy["PV Circulator | Industrial Solar Panel Recycling"],
  description: copy["Automated layer-by-layer PV recycling designed to preserve material quality and value."],
};
export const metadata = buildMetadata("/pv-circulator/", "zh-TW", pageCopy);

export default async function Page({ params }: { params: Promise<{ market: PublicSolutionMarket }> }) {
  const props = await loadPVCirculatorReference((await params).market, "zh-TW");
  return <><div className="pv-traditional-chinese" lang="zh-TW"><PVCirculatorPage locale="zh-TW" {...props} /></div><ProductJsonLd description={pageCopy.description} /></>;
}
