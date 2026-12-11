import Link from "next/link";
import { manualModels, manualsPath, manualTypes } from "../../lib/equipment-manuals";
import { localizedPublicPath, marketNames, publicSolutionMarketForPage, publicSolutionMarkets, type OurSolutionLocale } from "../../lib/our-solution/market";
import { euCountries, publicMarketFromCountry } from "../../lib/our-solution/public-preference";
import { PublicHeader } from "./public-header";
import "./marketing.css";

type Query = { market?: string; region?: string; model?: string; plus?: string };
export type ManualPageProps = { searchParams: Promise<Query> };

export function ManualsDirectory({ locale, query }: { locale: OurSolutionLocale; query: Query }) {
  const index = locale === "zh-TW" ? 1 : locale === "ja-JP" ? 2 : 0;
  const t = (en: string, zh: string, ja: string) => [en, zh, ja][index];
  const market = publicSolutionMarketForPage(query.market, locale);
  const destination = query.region && (euCountries.has(query.region) || publicSolutionMarkets.some(m => m === query.region)) ? query.region : market;
  const selectedMarket = publicSolutionMarkets.find(m => m === destination) ?? publicMarketFromCountry(destination);
  const names = new Intl.DisplayNames([locale], {type: "region"});
  const country = euCountries.has(destination) ? names.of(destination)! : marketNames[locale][selectedMarket];
  const model = manualModels.find(m => m.toLowerCase() === query.model);
  const plus = query.plus === "1";
  const directory = localizedPublicPath(locale, manualsPath);
  const support = localizedPublicPath(locale, "/support/") + "?market=" + selectedMarket;
  const configurationQuery = new URLSearchParams({market: selectedMarket});
  if (model) configurationQuery.set("model", model.toLowerCase());
  if (plus) configurationQuery.set("plus", "1");
  const product = localizedPublicPath(locale, "/pv-circulator/") + "?" + configurationQuery;
  const selection = new URLSearchParams({region: destination});
  if (model) selection.set("model", model.toLowerCase());
  if (plus) selection.set("plus", "1");
  const configLabel = model ?? t("All models", "所有機型", "すべての機種");
  const configuration = configLabel + (plus ? " + PLUS" : "");
  return <div className="pc-site pv-review pv-shell pv-support-page" lang={locale}>
    <PublicHeader locale={locale} solutionMarket={selectedMarket} languagePath={manualsPath} languageQuery={selection.toString()} solid />
    <main><div className="pc-wrap pv-manual-directory">
      <Link className="pc-text-link" href={support}>← {t("Support", "支援中心", "サポート")}</Link>
      <h1>{t("PV Circulator manuals", "PV Circulator 設備手冊", "PV Circulator マニュアル")}</h1>
      <p>{t("Select the installation country and line configuration to find or request the appropriate edition.", "選擇設備安裝國家與產線配置，查閱或索取適用版本。", "設置国とライン構成を選んで、該当する資料の閲覧や取り寄せができます。")}</p>
      <form className="pc-form pv-manual-filters" action={directory}>
        <label>{t("Installation country / market", "安裝國家／市場", "設置国・市場")}
          <select name="region" defaultValue={destination}>
            {publicSolutionMarkets.map(m => <option key={m} value={m}>{marketNames[locale][m]}</option>)}
            <optgroup label={t("EU member states", "歐盟成員國", "EU 加盟国")}>
              {[...euCountries].sort((a,b) => names.of(a)!.localeCompare(names.of(b)!, locale)).map(code => <option key={code} value={code}>{names.of(code)}</option>)}
            </optgroup>
          </select>
        </label>
        <label>{t("Base model", "基礎機型", "基本機種")}
          <select name="model" defaultValue={model?.toLowerCase() ?? ""}>
            <option value="">{t("All models", "所有機型", "すべての機種")}</option>
            {manualModels.map(m => <option value={m.toLowerCase()} key={m}>{m}</option>)}
          </select>
        </label>
        <label className="pv-manual-plus"><input type="checkbox" name="plus" value="1" defaultChecked={plus} /> PLUS</label>
        <button type="submit" className="pv-button">{t("Apply", "套用", "適用")}</button>
      </form>
      <h2>{country} · {configuration}</h2>
      {manualTypes.map(doc => {
        const title = doc.title[index];
        const subject = [title, country, model, plus ? "PLUS" : ""].filter(Boolean).join(" · ");
        const mailBody = [
          title, country, configuration,
          ...(destination === "EU" ? [t("Installation country:", "實際安裝國家：", "設置国：")] : []),
          t("Company:", "公司：", "会社名："), t("Equipment serial or project number:", "設備序號或專案編號：", "設備の製造番号または案件番号："),
          t("Preferred document language:", "需要的文件語言：", "希望する資料の言語："),
        ].join("\n");
        return <section className="pv-support-topic" id={doc.id} key={doc.id}>
          <h3>{title}</h3>
          {doc.id === "site" ? <div>
            <p>{t("Prepare the facility layout, available floor area, site power supply and representative panel specifications or samples. Check the equipment drawings and utility requirements before planning installation.", "請備妥廠房平面圖、可用面積、現場供電資料與代表性模組規格或樣品。規劃安裝前，請查閱設備圖面及公用設施需求。", "施設のレイアウト、設置可能面積、電源情報、代表的なモジュールの仕様書またはサンプルをご用意ください。設置計画の前に、設備図面とユーティリティ要件をご確認ください。")}</p>
            <div className="pv-manual-actions"><Link className="pc-text-link" href={product + "#specification"}>{t("View equipment specifications", "查看設備規格", "設備仕様を見る")} →</Link>
              <Link className="pc-text-link" href={product + "&inquiry=1#specification"}>{t("Start an equipment inquiry", "用此配置詢價", "この構成で問い合わせる")} →</Link></div>
          </div> : <div>
            <p>{t("Request the edition for your installation country and supplied equipment. Include the project or serial number so the equipment team can confirm access and revision.", "請提供專案編號或設備序號，由設備團隊核對取用資格、安裝國家及交付配置後，提供適用版本。", "案件番号または製造番号を添えてご依頼ください。設備担当者が利用資格、設置国と納入構成を確認し、該当する版をご案内します。")}</p>
            <a className="pc-text-link" href={`mailto:sales@pvcirconomy.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody)}`}>{t("Request manual by email", "以電子郵件索取手冊", "メールでマニュアルを依頼")} →</a>
          </div>}
        </section>;
      })}
    </div></main>
  </div>;
}
