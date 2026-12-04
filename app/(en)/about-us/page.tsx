import { buildMetadata } from "@/lib/seo/metadata";
import { UnifiedPageRoute } from '@/app/components/unified-page-route';
import { aboutPage } from '@/app/components/unified-page-data';

export const metadata = buildMetadata("/about-us/", "en-US", {
  title: "About us | PV Circonomy",
  description: "Learn how PV Circonomy provides US solar panel recycling services and supplies PV Circulator equipment developed by its parent company, TSGC.",
});
export default function AboutUsPage(){return <UnifiedPageRoute {...aboutPage}/>}
