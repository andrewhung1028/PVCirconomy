import localFont from 'next/font/local';
import { ReviewHome } from '../components/review-home';
const manrope = localFont({ src: '../../public/fonts/Manrope-Variable.ttf', weight: '300 800', display: 'swap' });
export const revalidate = 300;
export const metadata = { title: 'Solar panel recycling services | PV Circonomy', description: 'Learn how to request a solar panel recycling quote, plan delivery and track recovered materials.' };
export default function Home() { return <div className={manrope.className}><ReviewHome/></div>; }
