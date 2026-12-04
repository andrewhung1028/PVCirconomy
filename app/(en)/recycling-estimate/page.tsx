import { buildMetadata } from "@/lib/seo/metadata";
import { Shell } from '@/app/components/marketing';
import { RecyclingQuote } from '@/app/components/recycling-quote';
export const metadata = buildMetadata("/recycling-estimate/", "en-US", {
  title: "Solar panel recycling estimate | PV Circonomy",
  description: "Explore processing costs and delivery options for your solar panels based on their model, quantity, and condition.",
});
export default function Page() { return <Shell><RecyclingQuote /></Shell>; }
