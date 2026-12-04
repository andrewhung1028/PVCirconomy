import { buildMetadata } from "@/lib/seo/metadata";
import { ProductJsonLd } from "@/lib/seo/json-ld";
import { publicSolutionMarkets, type PublicSolutionMarket } from "../../../../lib/our-solution/market";
import { loadPVCirculatorReference } from "../../../components/pv-circulator-route-data";
import {PVCirculatorPage} from '../../../components/pv-circulator-page';

export const revalidate = 300;
export const dynamicParams = false;
export function generateStaticParams() {
  return publicSolutionMarkets.map(market => ({ market }));
}
const pageCopy = {
  title: "PV Circulator | 産業用太陽光パネルリサイクル設備",
  description: "使用済み太陽光パネルを層ごとに自動で分離し、薬品、加熱、工程用水を使わずに材料を回収します。",
};
export const metadata = buildMetadata("/pv-circulator/", "ja-JP", pageCopy);

export default async function Page({ params }: { params: Promise<{ market: PublicSolutionMarket }> }) {
  const props = await loadPVCirculatorReference((await params).market, "ja-JP");
  return <><div lang="ja-JP"><PVCirculatorPage locale="ja-JP" {...props} /></div><ProductJsonLd description={pageCopy.description} /></>;
}
