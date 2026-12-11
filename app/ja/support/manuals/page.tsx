import { ManualsDirectory, type ManualPageProps } from "../../../components/manuals-directory";

export const metadata = { title: "設備マニュアル | PV Circonomy" };

export default async function Page({ searchParams }: ManualPageProps) {
  return <ManualsDirectory locale="ja-JP" query={await searchParams} />;
}
