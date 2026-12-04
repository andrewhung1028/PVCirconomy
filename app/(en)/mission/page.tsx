import { buildMetadata } from "@/lib/seo/metadata";
import { UnifiedPageRoute } from '@/app/components/unified-page-route';
import { missionPage } from '@/app/components/unified-page-data';

export const metadata = buildMetadata("/mission/", "en-US", {
  title: "Our mission | PV Circonomy",
  description: missionPage.hero.description,
});
export default function MissionPage(){return <UnifiedPageRoute {...missionPage}/>}
