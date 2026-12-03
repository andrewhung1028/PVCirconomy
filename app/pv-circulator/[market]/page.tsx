import { publicSolutionMarkets, type PublicSolutionMarket } from "../../../lib/our-solution/market";
import { loadPVCirculatorReference } from "../../components/pv-circulator-route-data";
import localFont from 'next/font/local';
import {PVCirculatorPage} from '../../components/pv-circulator-page';
export const revalidate = 300;
export const dynamicParams = false;
export function generateStaticParams() {
  return publicSolutionMarkets.map(market => ({ market }));
}
const manrope=localFont({src:'../../../public/fonts/Manrope-Variable.ttf',weight:'300 800',display:'swap'});
export const metadata={alternates:{canonical:'/pv-circulator/',languages:{'en-US':'/pv-circulator/','ja-JP':'/ja/pv-circulator/','zh-TW':'/zh/pv-circulator/'}},title:'PV Circulator | Industrial Solar Panel Recycling',description:'Automated layer-by-layer PV recycling designed to preserve material quality and value.'};
export default async function Page({ params }: { params: Promise<{ market: PublicSolutionMarket }> }) {
  const props = await loadPVCirculatorReference((await params).market, "en-US");
  return <div className={manrope.className} lang="en-US"><PVCirculatorPage locale="en-US" {...props} /></div>;
}
