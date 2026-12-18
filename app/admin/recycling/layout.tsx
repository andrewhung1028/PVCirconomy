import { AdminNavigation } from "../../components/admin-navigation";
import "../../components/pricing-admin.css";

export const metadata = {
  title: "回收管理 | PV Circonomy",
  robots: { index: false, follow: false },
};

export default function RecyclingLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="pa" lang="zh-Hant">
      <AdminNavigation active="recycling">{children}</AdminNavigation>
    </main>
  );
}
