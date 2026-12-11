import { localizedPublicPath, type OurSolutionLocale, type PublicSolutionMarket } from "./our-solution/market";

export const manualModels = ["Economic", "Basic", "Premium"] as const;
export const manualsPath = "/support/manuals/";
export const manualTypes = [
  { id: "site", title: ["Site preparation guide", "場地準備指南", "設置準備ガイド"], keywords: "installation planning facilities utilities drawings 場址 供電 設置準備" },
  { id: "installation", title: ["Installation manual", "安裝說明書", "設置マニュアル"], keywords: "installer commissioning installation manual 安裝手冊 安装 工事" },
  { id: "operation", title: ["Operation manual", "操作說明書", "操作マニュアル"], keywords: "operator operating instructions operation manual 操作手冊 運転 取扱説明書" },
] as const;

export function manualsHref(locale: OurSolutionLocale, market: PublicSolutionMarket, model?: string, plus = false) {
  const query = new URLSearchParams({ market });
  if (model) query.set("model", model.toLowerCase());
  if (plus) query.set("plus", "1");
  return localizedPublicPath(locale, manualsPath) + "?" + query;
}
