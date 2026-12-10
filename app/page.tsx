import localFont from 'next/font/local';
import { ReviewHome } from './components/review-home';
const manrope = localFont({ src: '../public/fonts/Manrope-Variable.ttf', weight: '300 800', display: 'swap' });
export const revalidate = 300;
export const metadata = { title: 'Solar panel recycling & online quotations | PV Circonomy', description: 'PV Circonomy turns end-of-life solar panels into resources for the next generation of renewable energy. Recycling estimates, equipment and partnership inquiries.', robots: { index: true, follow: true } };
export default function Home() { return <div className={manrope.className}><ReviewHome/></div>; }
