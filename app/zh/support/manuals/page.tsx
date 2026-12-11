import { ManualsDirectory, type ManualPageProps } from "../../../components/manuals-directory";

export const metadata = { title: "設備手冊 | PV Circonomy" };

export default async function Page({ searchParams }: ManualPageProps) {
  return <ManualsDirectory locale="zh-TW" query={await searchParams} />;
}
