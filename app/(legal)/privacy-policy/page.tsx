import { LegalDocument } from "../legal-document";

export const metadata = {
  title: "Privacy Policy | PV Circonomy",
  description: "How PV Circonomy handles personal information, inquiries and recycling orders.",
};

export default function PrivacyPolicy() {
  return <LegalDocument slug="privacy-policy" />;
}
