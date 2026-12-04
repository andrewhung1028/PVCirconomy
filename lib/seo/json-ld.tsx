import type { OurSolutionLocale } from "@/lib/our-solution/market";
import { publicUrl, siteName, siteOrigin, type PublicPage } from "./urls";

const organizationId = `${siteOrigin}/#organization`;

function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

export function OrganizationJsonLd() {
  return <JsonLd data={{
    "@type": "Organization",
    "@id": organizationId,
    name: siteName,
    url: siteOrigin,
    logo: `${siteOrigin}/images/pv-circonomy-logo.svg`,
    parentOrganization: { "@type": "Organization", name: "TSGC Technologies Inc." },
  }} />;
}

export function WebsiteJsonLd() {
  return <JsonLd data={{
    "@type": "WebSite",
    name: siteName,
    url: publicUrl("/"),
    publisher: { "@id": organizationId },
  }} />;
}

export function ProductJsonLd({ description }: { description: string }) {
  return <JsonLd data={{
    "@type": "Product",
    name: "PV Circulator",
    description,
    brand: { "@type": "Brand", name: siteName },
  }} />;
}

export function FaqJsonLd({ entries }: { entries: readonly { question: string; answer: string }[] }) {
  return <JsonLd data={{
    "@type": "FAQPage",
    mainEntity: entries.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  }} />;
}

export function BreadcrumbJsonLd({ locale, items }: {
  locale: OurSolutionLocale;
  items: readonly { path: PublicPage; name: string }[];
}) {
  return <JsonLd data={{
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ path, name }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: publicUrl(path, locale),
    })),
  }} />;
}
