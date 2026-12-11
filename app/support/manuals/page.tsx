import { ManualsDirectory, type ManualPageProps } from "../../components/manuals-directory";

export const metadata = { title: "Equipment manuals | PV Circonomy" };

export default async function Page({ searchParams }: ManualPageProps) {
  return <ManualsDirectory locale="en-US" query={await searchParams} />;
}
