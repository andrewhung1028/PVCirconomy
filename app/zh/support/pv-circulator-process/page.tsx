import { ProcessReader } from "@/app/components/process-guide";
import { processGuide } from "@/lib/process-guide";

const locale = "zh-TW";
const guide = processGuide(locale, "US");
export const metadata = { title: guide.title, description: guide.summary };

export default function Page({ searchParams }: { searchParams: Promise<{ market?: string }> }) {
  return <ProcessReader locale={locale} searchParams={searchParams} />;
}
