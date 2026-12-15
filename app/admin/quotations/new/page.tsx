import localFont from "next/font/local";
import { StaffQuotation } from "./staff-quotation";

const font = localFont({ src: "../../../../public/fonts/Manrope-Variable.ttf", weight: "300 800", display: "swap" });
export const metadata = { title: "代客報價 | PV Circonomy", robots: {index:false, follow:false} };

export default function Page() {
  return <div className={font.className}><StaffQuotation /></div>;
}
