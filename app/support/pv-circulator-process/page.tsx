import { ProcessReader } from "@/app/components/process-guide";
import { processGuideEntry } from "@/lib/process-guide-entry";

const locale = "en-US";
const guide = processGuideEntry(locale, "US");
export const metadata = { title: guide.title, description: guide.summary };

export default function Page({ searchParams }: { searchParams: Promise<{ market?: string }> }) {
  return <ProcessReader locale={locale} searchParams={searchParams} />;
}
