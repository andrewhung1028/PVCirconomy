import { buildMetadata } from "@/lib/seo/metadata";
import { UnifiedPageRoute } from '@/app/components/unified-page-route';
import { approachPage } from '@/app/components/unified-page-data';

export const metadata = buildMetadata("/our-approach/", "en-US", {
  title: "Our recycling approach | PV Circonomy",
  description: approachPage.hero.description,
});
export default function ApproachPage(){return <UnifiedPageRoute {...approachPage}/>}
