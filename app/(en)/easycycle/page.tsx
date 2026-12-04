import { buildMetadata } from "@/lib/seo/metadata";
import { UnifiedPageRoute } from '@/app/components/unified-page-route';
import { easyCyclePage } from '@/app/components/unified-page-data';

export const metadata = buildMetadata("/easycycle/", "en-US", {
  title: "EasyCycle recycling passport | PV Circonomy",
  description: easyCyclePage.hero.description,
});

export default function EasyCyclePage(){return <UnifiedPageRoute {...easyCyclePage}/>}
