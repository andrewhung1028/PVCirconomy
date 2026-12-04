import { buildMetadata } from "@/lib/seo/metadata";
import { ProductJsonLd } from "@/lib/seo/json-ld";
import { publicSolutionMarkets, type PublicSolutionMarket } from "@/lib/our-solution/market";
import { loadPVCirculatorReference } from "@/app/components/pv-circulator-route-data";
import localFont from 'next/font/local';
import {PVCirculatorPage} from '@/app/components/pv-circulator-page';
export const revalidate = 300;
export const dynamicParams = false;
export function generateStaticParams() {
  return publicSolutionMarkets.map(market => ({ market }));
}
const manrope=localFont({src:'../../../../public/fonts/Manrope-Variable.ttf',weight:'300 800',display:'swap'});
const pageCopy = {
  title: "PV Circulator | Industrial solar panel recycling",
  description: "Automated layer-by-layer separation for end-of-life solar panels, designed to preserve material quality and value.",
};
export const metadata = buildMetadata("/pv-circulator/", "en-US", pageCopy);
export default async function Page({ params }: { params: Promise<{ market: PublicSolutionMarket }> }) {
  const props = await loadPVCirculatorReference((await params).market, "en-US");
  return <><div className={manrope.className} lang="en-US"><PVCirculatorPage locale="en-US" {...props} /></div><ProductJsonLd description={pageCopy.description} /></>;
}
