"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { PVCirculatorReference } from "./pv-circulator-route-data";
import type { OurSolutionLocale } from "../../lib/our-solution/market";

import { capacityCalendar, capacityDefaultFields, equipmentFieldValue, equipmentSchedule, type CapacityDefaults } from "../../lib/equipment-quantitative";

type LineRating = { panelsPerMinute: number; direct: number; support: number };
type Translate = (english: string) => string;

const { monthsPerYear, calendarHours } = capacityCalendar;

const labels = {
  days: "Operating days per year",
  shifts: "Shifts per day",
  hours: "Hours per shift",
  maintenance: "Planned maintenance outside work (hours/month)",
  inShiftMaintenance: "In-shift maintenance during work (hours/week)",
  uptime: "Uptime (%)",
  speed: "Operating speed (% of rated)",
} as const;

const fields = capacityDefaultFields.map(([key, , , min, max, step]) => ({ key, label: labels[key], min, max, step: step ?? "any" as const }));

type Field = typeof fields[number]["key"];

export const capacityEstimateId = "capacity-estimate";

export function showCapacityEstimate(focus = false) {
  const panel = document.getElementById(capacityEstimateId);
  panel?.scrollIntoView({ block: "start", behavior: "instant" });
  if (focus) panel?.querySelector("h3")?.focus({ preventScroll: true });
}

export function useCapacityEstimate(rating: LineRating, defaults: CapacityDefaults) {
  const [overrides, setCurrent] = useState<Partial<Record<Field, string>>>({});
  const current = Object.fromEntries(fields.map(({ key }) => [key, overrides[key] ?? String(defaults[key])])) as Record<Field, string>;
  const values = Object.fromEntries(fields.map(field => [field.key, current[field.key].trim() === "" ? NaN : Number(current[field.key])])) as Record<Field, number>;
  const { uptime, speed } = values;
  const { dailyHours, scheduledHours, calendarMaintenanceHours, scheduledMaintenanceHours, valid: validSchedule } = equipmentSchedule(values);
  const valid = validSchedule && capacityDefaultFields.every(field => equipmentFieldValue(field, values[field[0]]));
  const panelsPerHour = rating.panelsPerMinute * 60;
  const theoreticalHours = calendarHours;
  const afterMaintenanceHours = calendarHours - calendarMaintenanceHours;
  const availableHours = afterMaintenanceHours * uptime / 100;
  const effectiveHours = scheduledHours * (uptime / 100) * (speed / 100);
  const netOperatingHours = (scheduledHours - scheduledMaintenanceHours) * (uptime / 100) * (speed / 100);
  const theoretical = theoreticalHours * panelsPerHour;
  const afterMaintenance = afterMaintenanceHours * panelsPerHour;
  const availableCapacity = availableHours * panelsPerHour;
  const standardAnnual = effectiveHours * panelsPerHour;
  const netAnnual = netOperatingHours * panelsPerHour;
  const monthlyAverage = Math.round(netAnnual / monthsPerYear);
  return { current, setField: (key: Field, value: string) => setCurrent(current => ({ ...current, [key]: value })), valid, dailyHours, effectiveHours, standardAnnual, monthlyAverage, scheduledHours, theoretical, afterMaintenance, availableCapacity, netAnnual, panelsPerHour, theoreticalHours, afterMaintenanceHours, availableHours, netOperatingHours };
}

export function CapacityEstimate({ estimate, rating, shareThroughput, plusThroughput, businessCaseHref, locale, t, reference, feeInput, setFeeInput, annualFeeRevenue }: {
  estimate: ReturnType<typeof useCapacityEstimate>;
  rating: LineRating;
  shareThroughput: boolean;
  plusThroughput: number;
  businessCaseHref: string;
  locale: OurSolutionLocale;
  t: Translate;
  reference?: PVCirculatorReference;
  feeInput: string;
  setFeeInput: (value: string) => void;
  annualFeeRevenue: number | null;
}) {
  useEffect(() => {
    function scrollFromLink() {
      if (location.hash === `#${capacityEstimateId}`) showCapacityEstimate();
    }
    scrollFromLink();
    window.addEventListener("hashchange", scrollFromLink);
    return () => window.removeEventListener("hashchange", scrollFromLink);
  }, []);

  const { current, setField, valid, scheduledHours, theoretical, afterMaintenance, availableCapacity, netAnnual, monthlyAverage, panelsPerHour, theoreticalHours, afterMaintenanceHours, availableHours, effectiveHours, netOperatingHours } = estimate;
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const hours = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const annualCurrency = reference && new Intl.NumberFormat(locale, { style: "currency", currency: reference.currency, maximumFractionDigits: 0 });
  const annual = (value: number, operatingHours: number) => `${number.format(value)} ${t("panels/year")} (${number.format(panelsPerHour)} ${t("panels/hour")} × ${hours.format(operatingHours)} ${t("operating hours")})`;
  const results = [
    ["Calendar maximum", annual(theoretical, theoreticalHours)],
    ["Calendar capacity after maintenance", annual(afterMaintenance, afterMaintenanceHours)],
    ["Calendar capacity after downtime", annual(availableCapacity, availableHours)],
    ["Standard annual capacity before scheduled maintenance", annual(estimate.standardAnnual, effectiveHours)],
    ["Estimated output on your schedule", annual(netAnnual, netOperatingHours)],
    ["Average output over 12 months", `${number.format(monthlyAverage)} ${t("panels/month")}`],
  ] as const;

  return <section id={capacityEstimateId} className="pvc2-capacity" aria-labelledby="capacity-estimate-title">
    <div className="pvc2-capacity-content">
      <h3 id="capacity-estimate-title" tabIndex={-1}>{t("Capacity and staffing estimate")}</h3>
      <p>{t(shareThroughput
        ? "Economic, Basic and Premium share the same rated throughput. PLUS is rated at {throughput}."
        : "This estimate uses the Basic line’s rated throughput of {throughput}.").replace("{throughput}", (() => {
          const rate = shareThroughput ? plusThroughput : rating.panelsPerMinute;
          const count = rate.toLocaleString(locale, { maximumFractionDigits: 2 });
          return `${count} ${t(rate === 1 ? "panel/min" : "panels/min")}`;
        })())}</p>
      <div className="pvc2-capacity-fields">
        {fields.map(field => <label key={field.key}>{t(field.label)}
          <input type="number" min={field.min} max={field.max} step={field.step} value={current[field.key]}
            aria-describedby={field.key === "uptime" ? "capacity-uptime-note" : field.key === "maintenance" || field.key === "inShiftMaintenance" ? "capacity-maintenance-note" : undefined}
            onChange={event => setField(field.key, event.currentTarget.value)} />
        </label>)}
        {reference && <label>{t("Recycling fee")} ({reference.feeUnit})
          <input type="number" min="0" step="any" value={feeInput} required
            onChange={event => setFeeInput(event.currentTarget.value)} />
        </label>}
      </div>
      <p id="capacity-maintenance-note" className="pv-note">{t("Planned maintenance reduces scheduled output only with three shifts per day. In-shift maintenance always reduces scheduled output.")}</p>
      <p id="capacity-uptime-note" className="pv-note">{t("Uptime accounts for unplanned downtime after scheduled maintenance hours are deducted.")}</p>
      <div aria-live="polite">
        {!valid ? <p>{t("Check the input ranges, the 24-hour daily limit, and that maintenance fits the available hours.")}</p> : <>
          <dl className="pvc2-capacity-results">
            {results.map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd>{value}</dd></div>)}
            {annualFeeRevenue !== null && <div><dt>{t("Annual recycling fee revenue")}</dt><dd>{annualCurrency?.format(annualFeeRevenue)}</dd></div>}
            <div><dt>{t("Direct operation")}</dt><dd>{rating.direct} {t("person/shift")} · {number.format(scheduledHours * rating.direct)} {t("person-hours/year")}</dd></div>
            <div><dt>{t("Indirect support")}</dt><dd>{rating.support} {t("people/shift")} · {number.format(scheduledHours * rating.support)} {t("person-hours/year")}</dd></div>
          </dl>
          <div className="pvc2-route-actions">
            {monthlyAverage > 0 && <Link className="pv-button" href={`${businessCaseHref}&panelsPerMonth=${monthlyAverage}#operation`}>{t("Use monthly output in Business Case")}</Link>}
            {annualFeeRevenue !== null && <a className="pv-text-button" href="#routes">{t("Compare recycling profit")}</a>}
          </div>
        </>}
      </div>
      <p className="pv-note">{t("Direct staff operate the equipment. Indirect staff handle warehousing and pre-processing. Include unplanned changeovers or cleaning stops in uptime.")}</p>
    </div>
  </section>;
}
