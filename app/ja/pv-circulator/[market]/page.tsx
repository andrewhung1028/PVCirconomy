import { publicSolutionMarkets, type PublicSolutionMarket } from "../../../../lib/our-solution/market";
import { loadPVCirculatorReference } from "../../../components/pv-circulator-route-data";
import type {Metadata} from 'next';
import {PVCirculatorPage} from '../../../components/pv-circulator-page';

export const revalidate = 300;
export const dynamicParams = false;
export function generateStaticParams() {
  return publicSolutionMarkets.map(market => ({ market }));
}
export const metadata:Metadata={title:'PV Circulator | PV Circonomy',alternates:{canonical:'/ja/pv-circulator/',languages:{'en-US':'/pv-circulator/','ja-JP':'/ja/pv-circulator/'}}};

export default async function Page({ params }: { params: Promise<{ market: PublicSolutionMarket }> }) {
  const props = await loadPVCirculatorReference((await params).market, "ja-JP");
  return <div lang="ja-JP"><PVCirculatorPage locale="ja-JP" {...props} /></div>;
}
