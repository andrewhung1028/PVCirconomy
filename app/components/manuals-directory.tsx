import { internalBookPath } from "../../lib/internal-manuals";
import Link from "next/link";
import { redirect } from "next/navigation";
import { staffSession } from "../../server/auth/microsoft";
import { publicManualsEnabled, approvedManual, findManualConfiguration, manualsPath, documentsForProduct, manualProducts } from "../../lib/equipment-manuals";
import { localizedPublicPath, marketNames, publicSolutionMarketForPage, publicSolutionMarkets, type OurSolutionLocale } from "../../lib/our-solution/market";
import { euCountries, publicMarketFromCountry } from "../../lib/our-solution/public-preference";
import { ManualProductFields } from "./manual-product-fields";
import { SitePreparationReader } from "./site-preparation-reader";
import { PublicHeader } from "./public-header";
import "./marketing.css";

type Query = { read?: string; product?: string; version?: string; market?: string; region?: string; model?: string; plus?: string };
export type ManualPageProps = { searchParams: Promise<Query> };

export async function ManualsDirectory({ locale, query }: { locale: OurSolutionLocale; query: Query }) {
  const index = locale === "zh-TW" ? 1 : locale === "ja-JP" ? 2 : 0;
  const t = (en: string, zh: string, ja: string) => [en, zh, ja][index];
  const market = publicSolutionMarketForPage(query.market, locale);
  const staff = await staffSession();
  if (!publicManualsEnabled && !staff) {
    redirect(localizedPublicPath(locale, "/support/") + "?market=" + market);
  }
  const destination = query.region && (euCountries.has(query.region) || publicSolutionMarkets.some(m => m === query.region)) ? query.region : market;
  const selectedMarket = publicSolutionMarkets.find(m => m === destination) ?? publicMarketFromCountry(destination);
  const names = new Intl.DisplayNames([locale], {type: "region"});
  const country = euCountries.has(destination) ? names.of(destination)! : marketNames[locale][selectedMarket];
  const equipment = manualProducts.find(item => item.id === query.product)
    ?? manualProducts.find(item => item.markets.includes(selectedMarket)) ?? manualProducts[0];
  const isLine = equipment.id === "pv-circulator";
  const match = findManualConfiguration(equipment, query.version, query.model);
  const available = !!match && equipment.markets.includes(selectedMarket) &&
    (!query.product || query.product === equipment.id) && (!query.region || query.region === destination) &&
    (!!query.region || !query.market || publicSolutionMarkets.some(m => m === query.market)) &&
    (!query.plus || query.plus === "0");
  const { version, model } = match ?? equipment.configurations[0];
  const directory = localizedPublicPath(locale, manualsPath);
  const support = localizedPublicPath(locale, "/support/") + "?market=" + selectedMarket;
  const configurationQuery = new URLSearchParams({market: selectedMarket});
  if (model) configurationQuery.set("model", model.toLowerCase());

  const product = localizedPublicPath(locale, "/pv-circulator/") + "?" + configurationQuery;
  const selection = new URLSearchParams({region: destination, product: equipment.id, version});
  if (model) selection.set("model", model.toLowerCase());

  const configuration = [equipment.name + " " + version, model].filter(Boolean).join(" · ");
  const directoryUrl = directory + "?" + selection;
  const readingSite = query.read === "site" && isLine && available;
  const headerQuery = new URLSearchParams(selection);
  if (readingSite) headerQuery.set("read", "site");
  return <div className="pc-site pv-review pv-shell pv-support-page" lang={locale}>
    <PublicHeader locale={locale} solutionMarket={selectedMarket} languagePath={manualsPath} languageQuery={headerQuery.toString()} solid />
    <main><div className="pc-wrap pv-manual-directory">
      {readingSite ? <SitePreparationReader locale={locale} directory={directoryUrl + "#site"} product={product} selection={country + " · " + configuration} /> : <>
      <Link className="pc-text-link" href={support}>← {t("Support", "支援中心", "サポート")}</Link>
      <h1>{t("Equipment manuals", "設備手冊", "設備マニュアル")}</h1>
      <p>{t("Select the product, equipment version and installation country to find or request the appropriate edition.", "選擇產品、設備版本與安裝國家，查閱或索取適用版本。", "製品、設備バージョン、設置国を選んで、該当する資料の閲覧や取り寄せができます。")}</p>
      <form className="pc-form pv-manual-filters" action={directory}>
        <ManualProductFields key={selection.toString()} locale={locale} initialProduct={equipment} initialVersion={version} destination={destination} />
      </form>
      {!available ? <p role="status">{t("Manuals are unavailable for the requested configuration. Select an available combination above.", "目前未開放所選配置的手冊。請在上方選擇可用組合。", "指定した構成のマニュアルは現在利用できません。上で利用可能な組み合わせを選択してください。")}</p> : <>
      <h2>{country} · {configuration}</h2>
      {documentsForProduct(equipment).map(doc => {
        const title = doc.title[index];
        const edition = doc.id === "site" ? undefined : approvedManual({product: equipment.id, version, country: destination, model, plus: false, locale, document: doc.id});
        const subject = [title, equipment.name, version, country, model].filter(Boolean).join(" · ");
        const mailBody = [
          title, country, configuration,
          ...(destination === "EU" ? [t("Installation country:", "實際安裝國家：", "設置国：")] : []),
          t("Company:", "公司：", "会社名："), t("Equipment serial or project number:", "設備序號或專案編號：", "設備の製造番号または案件番号："),
          t("Preferred document language:", "需要的文件語言：", "希望する資料の言語："),
        ].join("\n");
        return <section className="pv-support-topic" id={doc.id} key={doc.id}>
          <h3>{title}</h3>
          <div>
          {staff && isLine && selectedMarket === "US" && version === "2.2" && model === "Premium" && <p>
            <a className="pc-text-link" href={internalBookPath(doc.id)}>{t("Staff: read the Traditional Chinese draft", "公司同仁：閱讀繁中草稿", "社員用：繁体字中国語の草稿を読む")} · v1.1 →</a>
          </p>}
          {doc.id === "site" ? <div>
            <p>{t("Prepare the facility layout, available floor area, site power supply and representative panel specifications or samples. Check the equipment drawings and utility requirements before planning installation.", "請備妥廠房平面圖、可用面積、現場供電資料與代表性模組規格或樣品。規劃安裝前，請查閱設備圖面及公用設施需求。", "施設のレイアウト、設置可能面積、電源情報、代表的なモジュールの仕様書またはサンプルをご用意ください。設置計画の前に、設備図面とユーティリティ要件をご確認ください。")}</p>
            <div className="pv-manual-actions"><Link className="pc-text-link" href={directoryUrl + "&read=site"}>{t("Read online", "線上閱讀", "オンラインで読む")} →</Link>
              <Link className="pc-text-link" href={product + "#specification"}>{t("View equipment specifications", "查看設備規格", "設備仕様を見る")} →</Link>
              <Link className="pc-text-link" href={product + "&inquiry=1#specification"}>{t("Start an equipment inquiry", "用此配置詢價", "この構成で問い合わせる")} →</Link></div>
          </div> : <div>
            <p>{t("Request the edition for your installation country and supplied equipment. Include the project or serial number so the equipment team can confirm access and revision.", "請提供專案編號或設備序號，由設備團隊核對取用資格、安裝國家及交付配置後，提供適用版本。", "案件番号または製造番号を添えてご依頼ください。設備担当者が利用資格、設置国と納入構成を確認し、該当する版をご案内します。")}</p>
            {edition && <p><a className="pc-text-link" href={edition.viewUrl}>{t("Read online", "線上閱讀", "オンラインで読む")} · {edition.revision} →</a></p>}
            <a className="pc-text-link" href={`mailto:sales@pvcirconomy.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody)}`}>{t("Request reading access by email", "以電子郵件申請閱讀權限", "メールで閲覧を申請")} →</a>
          </div>}
          </div>
        </section>;
      })}
      </>}
      </>}
    </div></main>
  </div>;
}
