import { InvestorPage } from "../../investor/investor-page";

export const revalidate = 300;
const title = "投資家情報 | PV Circonomy";
const description = "PV Circonomy が地域でのリサイクル、設備販売、回収材の買い取りを通じて築く再生資源の供給網をご紹介します。";
const canonical = "/ja/investor/";
export const metadata = {
  title, description,
  icons: { icon: "/images/pv-infinity.svg" },
  alternates: { canonical, languages: { "en-US": "/investor/", "zh-TW": "/zh/investor/", "ja-JP": "/ja/investor/" } },
  openGraph: { title, description, url: canonical },
};

export default function Page() {
  return <InvestorPage locale="ja-JP" />;
}
