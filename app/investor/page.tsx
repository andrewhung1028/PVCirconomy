import { InvestorPage } from "./investor-page";

export const revalidate = 300;
const title = "Investors | PV Circonomy";
const description = "Explore how PV Circonomy is building a global supply chain for materials recovered from solar panels through local recycling, equipment sales, and material offtake.";
const canonical = "/investor/";
export const metadata = {
  title, description,
  icons: { icon: "/images/pv-infinity.svg" },
  alternates: { canonical, languages: { "en-US": "/investor/", "zh-TW": "/zh/investor/", "ja-JP": "/ja/investor/" } },
  openGraph: { title, description: "One equipment sale can lead to years of material supply.", url: canonical },
};

export default function Page() {
  return <InvestorPage locale="en-US" />;
}
