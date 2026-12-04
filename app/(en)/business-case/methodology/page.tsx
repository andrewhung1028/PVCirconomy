import { buildMetadata } from "@/lib/seo/metadata";
import localFont from 'next/font/local';
import { BusinessCaseMethodology } from '@/app/business-case/methodology-content';
import '@/app/business-case/calculator.css';

const manrope = localFont({ src: '../../../../public/fonts/Manrope-Variable.ttf', weight: '300 800', display: 'swap' });

export const metadata = buildMetadata("/business-case/methodology/", "en-US", {
  title: "Business case calculation methodology | PV Circonomy",
  description: "See how monthly panel volume and regional assumptions drive the calculator’s estimates for processing capacity, material revenue, operating costs, and payback.",
});

export default async function MethodologyPage({ searchParams }: { searchParams: Promise<{ region?: string; market?: string; panelsPerMonth?: string }> }) {
  return <div className={manrope.className}><BusinessCaseMethodology {...await searchParams} /></div>;
}
