import localFont from "next/font/local";
import { AdminNavigation } from "../../../components/admin-navigation";
import "../../../components/pricing-admin.css";
import "./equipment.css";

const font = localFont({ src: "../../../../public/fonts/Manrope-Variable.ttf", weight: "300 800", display: "swap" });
export const metadata = { title: "設備報價 | PV Circonomy", robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={font.className}>
    <main className="pa" lang="zh-Hant">
      <AdminNavigation active="quotations">
      <div className="eq-quotes">{children}</div>
    </AdminNavigation></main>
  </div>;
}
