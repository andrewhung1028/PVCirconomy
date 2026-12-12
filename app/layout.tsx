import { SiteFooter } from "./components/site-footer";
import './globals.css';
import { PublicWebAnalytics } from './components/public-web-analytics';
import { PublicSectionScroll } from './components/public-section-scroll';

export const metadata={metadataBase:new URL('https://www.pvcirconomy.com'),title:'PV Circonomy | A new life for solar',description:'Solar panel recycling, PV Circulator technology and circular products.'};

export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en"><body><PublicSectionScroll />{children}<SiteFooter /><PublicWebAnalytics /></body></html>;
}
