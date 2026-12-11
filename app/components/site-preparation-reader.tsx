import Link from "next/link";
import type { OurSolutionLocale } from "../../lib/our-solution/market";

export function SitePreparationReader({locale, directory, product, selection}: {
  locale: OurSolutionLocale; directory: string; product: string; selection: string;
}) {
  const t = (en: string, zh: string, ja: string) => locale === "zh-TW" ? zh : locale === "ja-JP" ? ja : en;
  return <article className="pv-manual-reader">
    <Link className="pc-text-link" href={directory}>← {t("Equipment manuals", "設備手冊", "設備マニュアル")}</Link>
    <h1>{t("Site preparation guide", "場地準備指南", "設置準備ガイド")}</h1>
    <p>{selection}</p>
    <section><h2>{t("Prepare the site plan", "準備場地平面圖", "施設図面を準備する")}</h2>
      <p>{t("Gather the facility layout and available floor area. Compare the proposed space with the equipment drawing for the selected configuration. If the line includes PLUS, confirm the combined layout with the equipment team.", "備妥廠房平面圖與可用樓地板面積，對照所選配置的設備圖面。若包含 PLUS 模組，請與設備團隊確認整線配置。", "施設のレイアウトと設置可能面積を用意し、選択した構成の設備図面と照合してください。PLUS を含む場合は、ライン全体の配置を設備担当者と確認してください。")}</p>
    </section>
    <section><h2>{t("Check utilities", "核對公用設施", "ユーティリティを確認する")}</h2>
      <p>{t("Record the site's power supply and compressed air availability. Use the utilities and installation section of the specifications to discuss site requirements with the equipment team.", "整理現場供電與壓縮空氣供應資料，對照設備規格的「公用設施與安裝」項目，與設備團隊核對場地需求。", "現場の電源と圧縮空気の供給状況をまとめ、設備仕様のユーティリティ・設置条件を参照して、設備担当者と現場要件を確認してください。")}</p>
      <Link className="pc-text-link" href={product + "#specification"}>{t("View equipment specifications", "查看設備規格", "設備仕様を見る")} →</Link>
    </section>
    <section><h2>{t("Prepare for the project review", "準備專案審查資料", "案件確認の準備")}</h2>
      <p>{t("Include representative panel specifications or samples. In your inquiry, identify the installation site, training language and any commissioning needs.", "準備代表性模組的規格或樣品。詢價時附上安裝場址、培訓語言及試運轉需求。", "代表的なモジュールの仕様書またはサンプルを用意し、問い合わせ時に設置場所、研修言語、試運転の要件をお知らせください。")}</p>
      <Link className="pc-text-link" href={product + "&inquiry=1#specification"}>{t("Start an equipment inquiry", "用此配置詢價", "この構成で問い合わせる")} →</Link>
    </section>
  </article>;
}
