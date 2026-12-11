import { localizedPublicPath, type OurSolutionLocale, type PublicSolutionMarket } from "./our-solution/market";

export const publicManualsEnabled = false;

export const manualModels = ["Economic", "Basic", "Premium"] as const;
type Model = (typeof manualModels)[number];
export type ManualProduct = {
  id: "pv-circulator" | "jb-removal-tool"; name: string;
  markets: readonly PublicSolutionMarket[];
  configurations: readonly { version: string; model?: Model }[];
  disabledVersions: readonly string[];
};

export const manualProducts: readonly ManualProduct[] = [
  { id: "pv-circulator", name: "PV Circulator", markets: ["US"],
    configurations: [{ version: "2.3", model: "Basic" }, { version: "2.2", model: "Premium" }, { version: "3.0", model: "Basic" }],
    disabledVersions: ["2.0"] },
  { id: "jb-removal-tool", name: "JB Removal Tool", markets: ["US", "EU"],
    configurations: [{ version: "1.0" }], disabledVersions: [] },
];

export function findManualConfiguration(product: ManualProduct, version?: string, model?: string) {
  return product.configurations.find(entry =>
    (!version || entry.version === version) && (!model || entry.model?.toLowerCase() === model));
}

export const manualsPath = "/support/manuals/";
export const manualTypes = [
  { id: "site", title: ["Site preparation guide", "場地準備指南", "設置準備ガイド"], keywords: "installation planning facilities utilities drawings 場址 供電 設置準備" },
  { id: "installation", title: ["Installation manual", "安裝說明書", "設置マニュアル"], keywords: "installer commissioning installation manual 安裝手冊 安装 工事" },
  { id: "operation", title: ["Operation manual", "操作說明書", "操作マニュアル"], keywords: "operator operating instructions operation manual 操作手冊 運転 取扱説明書" },
] as const;

export function documentsForProduct(product: ManualProduct) {
  return manualTypes.filter(doc => doc.id !== "site" || product.id === "pv-circulator");
}

export function manualsHref(locale: OurSolutionLocale, market: PublicSolutionMarket, model?: string, product?: ManualProduct, version?: string) {
  const query = new URLSearchParams({ market });
  if (product) query.set("product", product.id);
  if (version && product) query.set("version", version);
  if (model) query.set("model", model.toLowerCase());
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
