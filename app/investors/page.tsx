import { PublicHeader } from "../components/public-header";
import "../components/review-home.css";
import "../components/home-narrative.css";

export const metadata = { title: "Investor inquiries | PV Circonomy" };

export default function Investors() {
  return (
    <div className="pv-review pv-light-nav hn-page">
      <PublicHeader solid />
      <main className="hn-investors">
        <div className="hn-copy">
          <p className="hn-eyebrow">Investor inquiries</p>
          <h1>Invest in PV Circonomy</h1>
          <p className="hn-body">
            Interested in our recycling operations, equipment or Material Upcycling work?
            Email us with your name, organization and areas of interest.
          </p>
          <a className="pv-button" href="mailto:investor@pvcirconomy.com?subject=Investor%20inquiry">investor@pvcirconomy.com</a>
        </div>
      </main>
    </div>
  );
}
