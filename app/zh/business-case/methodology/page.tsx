import { buildMetadata } from "@/lib/seo/metadata";
import { BusinessCaseMethodology } from "../../../business-case/methodology-content";
import "../../../business-case/calculator.css";

export const metadata = buildMetadata("/business-case/methodology/", "zh-TW", {
  title: "營運試算方法 | PV Circonomy",
  description: "太陽能板處理產能、材料收入、營運成本、EBITDA 與投資回收期的計算方式。",
});

export default async function ChineseMethodologyPage({ searchParams }: { searchParams: Promise<{ region?: string; market?: string; panelsPerMonth?: string }> }) {
  return <div className="pv-traditional-chinese" lang="zh-TW"><BusinessCaseMethodology locale="zh-TW" {...await searchParams} /></div>;
}
