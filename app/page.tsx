import localFont from "next/font/local";
import { HomeNarrative } from "./components/home-narrative";

const manrope = localFont({ src: "../public/fonts/Manrope-Variable.ttf", weight: "300 800", display: "swap" });

export const revalidate = 300;

export const metadata = {
  alternates: { canonical: "/", languages: { "en-US": "/", "zh-TW": "/zh/", "ja-JP": "/ja/" } },
  title: "Every solar panel will retire | PV Circonomy",
  description:
    "Our mission is to turn end-of-life solar panels into the resources for the next generation of renewable energy, without environmental impact and with real economic incentive.",
};

export default function Home() {
  return (
    <div className={manrope.className}>
      <HomeNarrative />
    </div>
  );
}
