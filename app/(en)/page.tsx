import { WebsiteJsonLd } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import localFont from 'next/font/local';
import { ReviewHome } from '@/app/components/review-home';
const manrope = localFont({ src: '../../public/fonts/Manrope-Variable.ttf', weight: '300 800', display: 'swap' });
export const revalidate = 300;
export const metadata = buildMetadata("/", "en-US", {
  title: "Solar panel recycling & online quotations | PV Circonomy",
  description: "Get solar panel recycling quotations, plan pickup or delivery, and learn how recycling records track recovered materials.",
});
export default function Home() { return <div className={manrope.className}><ReviewHome /><WebsiteJsonLd /></div>; }
