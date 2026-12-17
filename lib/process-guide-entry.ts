import { localizedPublicPath, type OurSolutionLocale, type PublicSolutionMarket } from "./our-solution/market";

export const processPath = "/support/pv-circulator-process/";

export function processGuideEntry(locale: OurSolutionLocale, market: PublicSolutionMarket) {
  const t = (en: string, zh: string, ja: string) => locale === "zh-TW" ? zh : locale === "ja-JP" ? ja : en;
  const audience = t("Support", "支援中心", "サポート");
  return {
    audience,
    title: t("PV Circulator recycling process", "PV Circulator 製程介紹", "PV Circulator のリサイクル工程"),
    summary: t(
      "Compare panel structures, recycling routes, the JB Removal Tool and PV Circulator models. Check dimension drawings, material quality, utilities and space requirements.",
      "對照單玻、雙玻板的結構與回收流程，了解 JB Removal Tool、各機型尺寸圖、出料品質、水電氣需求與場地規劃。",
      "パネルの層構成と工程図、JB Removal Tool、各機種の寸法図、回収物の品質、用水・電源・圧縮空気の条件と設置スペースを確認できます。"),
    read: t("Read online", "線上閱讀", "オンラインで読む"),
    download: t("Download PDF", "下載 PDF", "PDF をダウンロード"),
    href: localizedPublicPath(locale, processPath) + "?market=" + market,
    pdf: "/documents/PV-Circulator-Process-" + locale + ".pdf",
    support: localizedPublicPath(locale, "/support/") + "?market=" + market,
    keywords: "PV Circulator PLUS recycling process flow panel module broken double glass glass-glass backsheet standard line materials diagram guide PDF milling separation traceability silver powder airflow quality purity power air water utilities footprint dimensions layout space kW PLUS Basic Economic Premium 製程 介紹 原理 常溫 銑削 篩分 氣流分選 回收履歷 含銀細粉 流程 流程圖 回收材料 太陽能板 板型 單玻 雙玻 破損 破片 電池粉 銀 銅帶 玻璃 背板 EVA 純度 電力 壓縮空氣 安裝 占地 空間規劃 リサイクル 分離原理 常温 切削 銀含有微粉 風力選別 工程 パネル 両面ガラス 破損 素材 回収 純度 設置面積",
  };
}
export type ProcessGuideEntry = ReturnType<typeof processGuideEntry>;
