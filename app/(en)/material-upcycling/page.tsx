import { buildMetadata } from "@/lib/seo/metadata";
import { UnifiedPageRoute } from '@/app/components/unified-page-route';
import { upcyclingPage } from '@/app/components/unified-page-data';
export const metadata = buildMetadata("/material-upcycling/", "en-US", {
  title: "Material upcycling | PV Circonomy",
  description: upcyclingPage.hero.description,
});
export default function MaterialUpcyclingPage(){return <UnifiedPageRoute {...upcyclingPage}/>}
