import { HomeNarrative } from "../components/home-narrative";

export const revalidate = 300;
export const metadata = {
  title: "每一片太陽能板終將退役 | PV Circonomy",
  description: "我們回收退役太陽能板，提供在地回收業者 PV Circulator 設備，並整合各地回收的材料供應製造商。",
  alternates: { canonical: "/zh/", languages: { "en-US": "/", "zh-TW": "/zh/", "ja-JP": "/ja/" } },
};

export default function Home() {
  return <HomeNarrative locale="zh-TW" />;
}
