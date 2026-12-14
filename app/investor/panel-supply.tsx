import { translate, localHref, type OurSolutionLocale } from "../../lib/i18n/narrative";
import { freightChargeForVehicle } from "../../lib/delivery";
import { parameter, scenarioPanelWeightKg, scenarioPanelWeightLb } from "../../lib/our-solution/parameters";
import { websiteDataFromAssumptions, websiteNumber } from "../../lib/our-solution/public-data";
import { equipmentScenario } from "./economics";
import s from "./panel-supply.module.css";

const rounded = (n: number) => Math.round(n).toLocaleString("en-US");
const dollars = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

// Fixed U.S. illustration using the PV Circulator freight model on Dec 14, 2026.
// A 53-foot trailer fits 16 single-layer pallets of 30 panels at the modeled weight.
const trailer = { base: 0, perMile: 3.11, minimum: 1000 };
const panelsPerLoad = 16 * 30;
const feePerLb = 0.10;
const nearbyMiles = 200;
const distantMiles = 600;

export async function OwnerBenefits({ locale }: { locale: OurSolutionLocale }) {
  const t = translate(locale);
  const scenario = await equipmentScenario();
  if (!scenario) return <a href={localHref(locale, "/solutions/?market=US#regulation")}>{t("Compare processing emissions →")}</a>;

  const { data, panelsPerMw, solutions, annualMW } = scenario;
  const assumptions = websiteDataFromAssumptions(data.assumptions);
  const weightLb = scenarioPanelWeightLb(data) * panelsPerMw;
  const processing = weightLb * feePerLb;
  const trips = Math.ceil(panelsPerMw / panelsPerLoad);
  const freight = (miles: number) => trips * freightChargeForVehicle(miles, trailer)!;
  const nearby = freight(nearbyMiles);
  const distant = freight(distantMiles);
  const { SHREDDING: shredding, HOT_KNIFE: thermal, PVCIRCULATOR: circulator } = solutions;
  const methods = [shredding, thermal, circulator];
  const maxEmissions = Math.max(...methods.map(m => m.co2eTPerMw));
  const reduction = (method: typeof shredding) => (method.co2eTPerMw - circulator.co2eTPerMw).toFixed(2);

  return <div className={s.owner}>
    <h3>{t("What an owner gets from retiring 1 MW")}</h3>
    <div className={s.diagram}>
      <div className={s.input}>
        <svg viewBox="0 0 54 34" aria-hidden="true">
          <path d="M1 1h52v32H1zM14 1v32M27 1v32M40 1v32M1 12h52M1 22h52" />
        </svg>
        <div>{t("{0}{1}≈ {2} panels at {3} W", <div className={s.label}>{t("Owner retires")}</div>, <strong>{t("1 MW")}</strong>, rounded(panelsPerMw), parameter(data, 10, "Panel rating"))}</div>
      </div>
      <div className={s.twoReturns}>{t("Two returns to the owner")}</div>

      <div className={s.cost}>
        <div className={s.label}>{t("Lower retirement cost")}</div>
        <strong>{t("Lower fee, or none")}</strong>
        <div>{t("On-site recycling cuts inbound freight to $0. The owner saves {0} compared with a {1}-mile haul or {2} compared with {3} miles.", <b>{dollars(nearby)}</b>, nearbyMiles, <b>{dollars(distant)}</b>, distantMiles)}</div>
        <div>{t("At a $0 recycling fee, our {0} model estimates {1} for a recycler processing {2} MW a year.", data.scenario.region, <b>{t("{0} in EBITDA per MW", dollars(circulator.perMw.ebitda))}</b>, rounded(annualMW))}</div>
      </div>

      <div className={s.carbon}>
        <div className={s.label}>{t("Carbon result")}</div>
        <div className={s.now}>
          <div>{t("{0} · Reputation through ESG disclosure", <b>{t("Today")}</b>)}</div>
          <div>{t("{0} or {1} t less than thermal processing. Each panel’s EasyCycle passport records the result.", <b>{t("{0} t CO₂e less than shredding", reduction(shredding))}</b>, reduction(thermal))}</div>
          <div className={s.chart}>
            <div>{t("Processing electricity emissions · t CO₂e per MW")}</div>
            {methods.map(method =>
              <div className={s.bar} key={method.code}>
                <span>{method === thermal ? t("Thermal") : method.label}</span>
                <i aria-hidden="true" style={{ width: maxEmissions ? method.co2eTPerMw / maxEmissions * 100 + "%" : 0 }} />
                <span>{method.co2eTPerMw.toFixed(2)}</span>
              </div>
            )}
          </div>
        </div>
        <div className={s.future}>{t("{0} · Potential carbon credit revenue{1}", <b>{t("Later")}</b>, <div>{t("Owners could earn revenue if a carbon program verifies the emissions saved during recycling and issues credits they can sell.")}</div>)}</div>
      </div>
    </div>

    <div className={s.flow}>{t("How panels reach the line{0}One line needs about {1} panels a week to reach 100 MW a year.", <div className={s.route}>
        <div>{t("{0}Retires panels", <b>{t("Owner")}</b>)}</div>
        <i aria-hidden="true" />
        <div>{t("{0}Refers the project", <b>PV Circonomy</b>)}</div>
        <i aria-hidden="true" />
        <div>{t("{0}Processes the panels", <b>{t("Nearest PV Circulator recycler")}</b>)}</div>
      </div>, rounded(100 * panelsPerMw / 52))}</div>
    <details>
      <summary>{t("Assumptions and sources")}</summary>
      <small>{t("Owner economics")}</small>
      <h4>{t("How we estimate costs and emissions")}</h4>
      <p>{t("{0} The {1} (Dec. 14, 2026) allows up to {2} panels per trailer. We model {3} trips at ${4} per mile one way, with a {5} minimum per trip. On-site recycling eliminates those trips. The savings cover only the cost of hauling retired panels. They exclude moving the equipment and shipping recovered materials.", <b>{t("Inbound freight.")}</b>, <a href={localHref(locale, "/pv-circulator/?market=US#pvc2-distance-title")}>{t("U.S. freight model")}</a>, panelsPerLoad, trips, trailer.perMile.toFixed(2), dollars(trailer.minimum))}</p>
      <p>{t("{0} The {1} assumes the recycler sells cell powder directly to a refiner. EBITDA excludes freight. The $0 recycling fee illustrates how material sales can support the recycler. Actual fees vary by project.", <b>{t("Recycler earnings.")}</b>, <a href="#economics">{t("{0} model", data.scenario.region)}</a>)}</p>
      <p>{t("{0} At ${1}/lb, the owner pays {2} to process 1 MW of panels at {3} kg each (about {4} lb in total). Including inbound freight, the cost rises to {5} at {6} miles or {7} at {8} miles. These estimates exclude removal, packing, handling and taxes.", <b>{t("For comparison.")}</b>, feePerLb.toFixed(2), dollars(processing), scenarioPanelWeightKg(data), rounded(weightLb), dollars(processing + nearby), nearbyMiles, dollars(processing + distant), distantMiles)}</p>
      <p>{t("{0} Our {1} uses {2}, {3} and {4} kWh per panel for shredding, thermal processing and PV Circulator, respectively. We apply the {5} average of {6} kg CO₂e/kWh. This excludes transport and downstream processing.", <b>{t("Processing.")}</b>, <a href={localHref(locale, "/solutions/?market=US#regulation")}>{t("U.S. model")}</a>, shredding.kwh, thermal.kwh, circulator.kwh, <a href="https://www.epa.gov/egrid/summary-data">{t("EPA eGRID")}</a>, websiteNumber(assumptions, "impact.grid_kg_co2e_per_kwh"))}</p>
    </details>
  </div>;
}
