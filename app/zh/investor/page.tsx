import { InvestorPage } from "../../investor/investor-page";

export const revalidate = 300;
const title = "投資人專區 | PV Circonomy";
const description = "瞭解 PV Circonomy 如何透過在地回收、設備銷售與材料收購，建立再生材料供應網絡。";
const canonical = "/zh/investor/";
export const metadata = {
  title, description,
  icons: { icon: "/images/pv-infinity.svg" },
  alternates: { canonical, languages: { "en-US": "/investor/", "zh-TW": "/zh/investor/", "ja-JP": "/ja/investor/" } },
  openGraph: { title, description, url: canonical },
};

export default function Page() {
  return <InvestorPage locale="zh-TW" />;
}
