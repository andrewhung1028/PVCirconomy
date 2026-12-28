import { redirect } from "next/navigation";
import { publicRecyclingEstimates } from "../../lib/recycling-availability";
import { Shell } from '../components/marketing';
import { RecyclingQuote } from '../components/recycling-quote';
export const metadata = { title: 'Recycling estimate | PV Circonomy', description: 'Explore solar panel recycling processing costs, panel condition and delivery options.' };
export default function Page() {
  if (!publicRecyclingEstimates) redirect("/recycling/#pricing");
  return <Shell><RecyclingQuote /></Shell>;
}
