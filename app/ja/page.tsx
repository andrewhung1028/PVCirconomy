import { HomeNarrative } from "../components/home-narrative";

export const revalidate = 300;
export const metadata = {
  title: "太陽光パネルには、いつか寿命が訪れます | PV Circonomy",
  description: "使用済み太陽光パネルをリサイクルし、地域のリサイクル事業者に PV Circulator を提供します。各地の回収材をまとめてメーカーに供給します。",
  alternates: { canonical: "/ja/", languages: { "en-US": "/", "zh-TW": "/zh/", "ja-JP": "/ja/" } },
};

export default function Home() {
  return <HomeNarrative locale="ja-JP" />;
}
