import { LegalDocument } from "../legal-document";

export const metadata = {
  title: "Cookie Policy | PV Circonomy",
  description: "Cookies, browser storage, analytics and how to manage your settings.",
};

export default function CookiePolicy() {
  return <LegalDocument slug="cookie-policy" />;
}
