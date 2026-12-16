import { SalesContact } from "../../components/sales-contact";
import { PublicHeader } from "../../components/public-header";
import { marketNames, publicSolutionMarkets } from "../../../lib/our-solution/market";
import { InquiryForm } from "./inquiry";
import { isTopic, topics } from "./topics";
import "../../components/review-home.css";
import s from "./inquiry.module.css";

export const metadata = { title: "Project inquiry | PV Circonomy" };

export default async function ProjectInquiry({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const topic = isTopic(params.topic) ? params.topic : "materials";
  const market = publicSolutionMarkets.find(item => item === params.market);
  const material = typeof params.material === "string" ? params.material : undefined;
  const region = market && marketNames["en-US"][market];
  return (
    <div className={`pv-review pv-light-nav ${s.page}`}>
      <PublicHeader solid solutionMarket={market} />
      <main>
        <div className={s.inquiry}>
          <div>
            <a href={`/solutions/${market ? "?market=" + market : ""}#pathways`}>← Our Solution</a>
            <h1>{topics[topic].title}</h1>
            <p>{topics[topic].guidance}</p>
          </div>
          <div key={[topic, market, material].join("-")}>
            <SalesContact topic={topic} locale="en-US" market={market} />
            <InquiryForm topic={topic} material={material} region={region} />
          </div>
        </div>
      </main>
    </div>
  );
}
