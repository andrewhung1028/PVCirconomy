import Image from "next/image";
import { SignNda } from "./sign";
import "./nda.css";

export const metadata = {
  title: "Mutual NDA | PV Circonomy",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};

export default function Page() {
  return (
    <main className="nda-main nda-public" lang="en">
      <header className="nda-brand">
        <Image src="/images/pv-infinity.svg" width={44} height={26} alt="" /> PV Circonomy
      </header>
      <SignNda />
    </main>
  );
}
