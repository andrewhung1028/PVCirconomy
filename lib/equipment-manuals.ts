import { localizedPublicPath, type OurSolutionLocale, type PublicSolutionMarket } from "./our-solution/market";

export const manualProducts = [
  { id: "pv-circulator", name: "PV Circulator", versions: ["2.3", "2.0"] },
  { id: "jb-removal-tool", name: "JB Removal Tool", versions: ["1.0"] },
] as const;
export type ManualProduct = (typeof manualProducts)[number];

export function manualVersion(product: ManualProduct, value?: string) {
  return product.versions.find(version => version === value) ?? product.versions[0];
}

export const manualModels = ["Economic", "Basic", "Premium"] as const;
export const manualsPath = "/support/manuals/";
export const manualTypes = [
  { id: "site", title: ["Site preparation guide", "場地準備指南", "設置準備ガイド"], keywords: "installation planning facilities utilities drawings 場址 供電 設置準備" },
  { id: "installation", title: ["Installation manual", "安裝說明書", "設置マニュアル"], keywords: "installer commissioning installation manual 安裝手冊 安装 工事" },
  { id: "operation", title: ["Operation manual", "操作說明書", "操作マニュアル"], keywords: "operator operating instructions operation manual 操作手冊 運転 取扱説明書" },
] as const;

export function documentsForProduct(product: ManualProduct) {
  return manualTypes.filter(doc => doc.id !== "site" || product.id === "pv-circulator");
}

export function manualsHref(locale: OurSolutionLocale, market: PublicSolutionMarket, model?: string, plus = false, product?: ManualProduct, version?: string) {
  const query = new URLSearchParams({ market });
  if (product) query.set("product", product.id);
  if (version && product) query.set("version", manualVersion(product, version));
  if (model) query.set("model", model.toLowerCase());
  if (plus) query.set("plus", "1");
  return localizedPublicPath(locale, manualsPath) + "?" + query;
}

// Only add Andrew-approved reading links. Customer manuals use a SharePoint
// browser-view link restricted to the authorized recipients at the source.
type ManualEdition = {
  product: ManualProduct["id"];
  version: string;
  country: string;
  locale: OurSolutionLocale;
  model?: string;
  plus: boolean;
  document: "installation" | "operation";
  revision: string;
  viewUrl: string;
};

const approvedEditions: readonly ManualEdition[] = [];

export function approvedManual(selection: Omit<ManualEdition, "revision" | "viewUrl">) {
  return approvedEditions.find(edition =>
    edition.product === selection.product && edition.version === selection.version &&
    edition.country === selection.country && edition.locale === selection.locale &&
    edition.model === selection.model && edition.plus === selection.plus &&
    edition.document === selection.document);
}
