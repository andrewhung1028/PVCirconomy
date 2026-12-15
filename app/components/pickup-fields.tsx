"use client";

import { formatPickupDistance, pickupDistanceLabel, handlingAssumptions, handlingCost, type PickupFees, needsLiftgate, pickupEquipmentNote, pickupHoursPerWorker, type suggestPickupLabor, type PickupDetails } from "../../lib/pickup";
import { money } from "../../lib/batch-quote";

type PickupFieldsProps = {
  value: PickupDetails;
  fees?: PickupFees;
  onChange: (change: Partial<PickupDetails>) => void;
  suggestion: ReturnType<typeof suggestPickupLabor>;
  laborAdjusted: boolean;
  onLaborChange: (override: Pick<PickupDetails, "workers" | "laborHours"> | null) => void;
  estimatedWeightLb: number | null;
  estimatedGrossWeightLb: number | null;
  estimatedPalletCount: number;
  quantity: number;
};

const measurements = [
  ["palletCount", "Actual pallet count"],
  ["grossWeightLb", "Actual total gross weight (lb)"],
  ["lengthIn", "Pallet outside length (in)"],
  ["widthIn", "Pallet outside width (in)"],
  ["heightIn", "Pallet outside height (in)"],
] as const;

function personMinutes(value: number) {
  return value.toLocaleString() + (value === 1 ? " person-minute" : " person-minutes");
}

export function PickupFields({
  value, fees, onChange, suggestion, laborAdjusted, onLaborChange, estimatedWeightLb, estimatedGrossWeightLb, estimatedPalletCount, quantity,
}: PickupFieldsProps) {
  const a = handlingAssumptions;
  const labor = suggestion && fees ? handlingCost(value, fees) : null;
  const seconds = suggestion ? Math.round(60 * suggestion.personMinutes / suggestion.workers) : 0;
  const minutes = Math.floor(seconds / 60);
  const duration = [
    minutes >= 60 && `${Math.floor(minutes / 60)} hr`,
    minutes % 60 !== 0 && `${minutes % 60} min`,
    seconds % 60 !== 0 && `${seconds % 60} sec`,
  ].filter(Boolean).join(" ");
  const automaticLiftgate = needsLiftgate(value);
  const palletCount = suggestion && `${suggestion.pallets.toLocaleString()} ${suggestion.pallets === 1 ? "pallet" : "pallets"}`;
  const tasks = (suggestion?.work ?? []).map(task => task === "carrying" ? "moving pallets" : task);
  function check(
    key: "removed" | "properlyPacked" | "packingHelp" | "carryingHelp" | "residential" |
      "dock" | "forklift" | "liftgate" | "limitedAccess" | "appointment",
    label: string,
    hint?: string,
    automatic = false,
  ) {
    return (
      <div className="pv-pickup-choice">
        <label className="pv-pickup-check">
          <input
            type="checkbox"
            checked={value.removed && value[key]}
            required={key === "removed"}
            disabled={automatic}
            aria-describedby={hint ? `pickup-${key}-hint` : undefined}
            onChange={event => onChange({ [key]: event.target.checked })}
          />
          {label}
        </label>
        {hint && <small id={`pickup-${key}-hint`}>{hint}</small>}
      </div>
    );
  }

  return (
    <fieldset className="pv-pickup-fields">
      <legend>Pickup preparation &amp; services</legend>
      <p>
        {quantity.toLocaleString()} panels · {value.palletCount == null ? estimatedPalletCount.toLocaleString() + " estimated" : value.palletCount.toLocaleString()} pallets ·{" "}
        {estimatedWeightLb !== null
          ? `${estimatedWeightLb.toLocaleString(undefined, { maximumFractionDigits: 1 })} lb panel weight`
          : "Panel weight requires confirmation"}
        {estimatedGrossWeightLb !== null && ` · ${estimatedGrossWeightLb.toLocaleString(undefined, { maximumFractionDigits: 1 })} lb estimated gross weight`}.
        {" "}Panel specifications and condition are carried from your quotation.
      </p>
      {check("removed", "Panels are removed from their installation and consolidated for pickup",
        !value.removed ? "Confirm this first to select pickup services." : undefined)}
      <fieldset className="pv-pickup-group" disabled={!value.removed}>
        <legend>Packaging</legend>
        {check("properlyPacked", "Panels are properly packed",
          "Panels must be stacked securely on pallets and held in place with stretch wrap or packing straps.")}
        {check("packingHelp", "I need palletizing or repacking assistance",
          value.packingHelp ? "Included until you confirm packing." : undefined, true)}
      </fieldset>
      <fieldset className="pv-pickup-group" disabled={!value.removed}>
        <legend>On-site handling</legend>
        {check("residential", "Residential pickup address")}
        {check("carryingHelp", "I need help moving pallets to the loading point",
          value.residential ? "Required for residential pickup." : undefined, value.residential)}
        {check("dock", "A suitable loading dock is available")}
        {check("forklift", "A suitable forklift is available")}
        {check("liftgate", "Liftgate service is required",
          value.removed && automaticLiftgate ? "Required when neither a dock nor a forklift is available." : undefined,
          automaticLiftgate)}
        <fieldset className="pv-pickup-loading">
          <legend>Will your team load the truck? (required)</legend>
          {[true, false].map(loads => (
            <label key={String(loads)} className="pv-pickup-check">
              <input type="radio" name="customerLoads" required checked={value.customerLoads === loads}
                onChange={() => onChange({ customerLoads: loads })} />
              {loads ? "Yes, we will load the truck" : "No, we need loading assistance"}
            </label>
          ))}
          {value.removed && value.customerLoads !== null && (
            <p aria-live="polite">
              {value.customerLoads
                ? "Your team will load the truck. We exclude loading labor from the estimate."
                : "Our crew will load the truck. The estimate includes loading labor."}
              {value.liftgate && " The liftgate fee applies either way."}
            </p>
          )}
        </fieldset>
        {check("limitedAccess", "Site has limited vehicle access")}
        {check("appointment", "Advance notice or a site appointment is required")}
      </fieldset>
      {value.removed && (
        <>
          <fieldset className="pv-pickup-group pv-pickup-measurements">
            <legend>Shipment measurements</legend>
            <p>
              Enter the pallet count. We estimate missing weight and dimensions from your panel details.
              If available, include pallets and packaging in the total weight and measure the outside of a loaded pallet.
            </p>
            <div className="pv-pickup-dimensions">
              {measurements.map(([key, label]) => (
                <label key={key}>
                  <span>{label} <small aria-hidden="true">{key === "palletCount" ? "(required)" : "(optional)"}</small></span>
                  <input
                    type="number" required={key === "palletCount"}
                    min={key === "palletCount" ? 1 : 0.01}
                    max="1000000"
                    step={key === "palletCount" ? "1" : "any"}
                    value={value[key] ?? ""}
                    placeholder={key === "grossWeightLb" && estimatedGrossWeightLb !== null
                      ? estimatedGrossWeightLb.toFixed(1) + " estimated"
                      : key === "palletCount" && estimatedPalletCount ? String(estimatedPalletCount) + " estimated" : ""}
                    onChange={event => onChange({ [key]: event.target.value === "" ? null : Number(event.target.value) })}
                  />
                </label>
              ))}
            </div>
          </fieldset>
          {suggestion && (
            <fieldset className="pv-pickup-group pv-pickup-measurements">
              <legend>Handling estimate (required)</legend>
              <p aria-live="polite">
                <strong>Suggested crew of {suggestion.workers} · {duration} per person</strong>
                <br />Includes {new Intl.ListFormat("en-US").format(tasks)}.
                {automaticLiftgate && value.customerLoads === null && " We include loading until you confirm who will load the truck."}
              </p>
              <details className="pv-details">
                <summary>How we estimate labor</summary>
                <p>We add up the work of the whole crew. Two people working for 30 seconds each contribute one person-minute.</p>
                <ul>
                  {suggestion.work.includes("packing") &&
                    <li>Packing · {quantity.toLocaleString()} {quantity === 1 ? "panel" : "panels"} × {personMinutes(a.packingPersonMinutesPerPanel)} per panel</li>}
                  {suggestion.work.includes("carrying") &&
                    <li>Moving pallets to the loading point · {palletCount} × {personMinutes(a.carryingPersonMinutesPerPallet)} per pallet</li>}
                  {suggestion.work.includes("loading") &&
                    <li>{value.liftgate ? "Liftgate loading" : "Loading"} · {palletCount} × {personMinutes(suggestion.loadingPersonMinutesPerPallet)} per pallet</li>}
                </ul>
                <p>
                  <strong>{personMinutes(suggestion.personMinutes)} in total.</strong>{" "}
                  We divide this total by the number of workers to estimate time per person.
                </p>
                {(suggestion.work.includes("carrying") || suggestion.work.includes("loading")) && (
                  <p>
                    {suggestion.work.includes("loading") && "We count loading once. "}
                    {value.palletCount === null ? "We use the estimated pallet count until you enter the actual count."
                      : "We use the pallet count you entered."}
                  </p>
                )}
              </details>
              <div className="pv-fieldpair">
                <label>Estimated handling workers
                  <input type="number" required min="1" max="1000000" step="1" value={value.workers ?? ""}
                    onChange={event => {
                      const workers = event.target.value === "" ? null : Number(event.target.value);
                      const laborHours = workers && workers > 0
                        ? pickupHoursPerWorker(suggestion.personMinutes, workers) : null;
                      onLaborChange({ workers, laborHours });
                    }} />
                </label>
                <label>Estimated hours per worker
                  <input type="number" required min="0.01" max="1000000" step="any" value={value.laborHours ?? ""}
                    onChange={event => onLaborChange({
                      workers: value.workers,
                      laborHours: event.target.value === "" ? null : Number(event.target.value),
                    })} />
                </label>
              </div>
              {laborAdjusted && <button type="button" className="pv-text-button" onClick={() => onLaborChange(null)}>Use suggested estimate</button>}
              {labor && (
                <p aria-live="polite">
                  {labor.hourlyCost < labor.amount
                    ? <>Labor comes to {money(labor.hourlyCost)} at the hourly rate. The <strong>{money(labor.amount)} minimum</strong> applies.</>
                    : <>Estimated labor charge <strong>{money(labor.amount)}</strong></>}
                </p>
              )}
              <p>Adjust the estimate for site conditions. Changes to the workload reset it.</p>
            </fieldset>
          )}
          <label>
            Pickup instructions (optional)
            <textarea maxLength={1000} value={value.notes} onChange={event => onChange({ notes: event.target.value })} />
          </label>
          <p>Packaging, manual handling and special services may add charges. We confirm rates and staffing before pickup.{value.liftgate && " We also check liftgate compatibility."}</p>
        </>
      )}
    </fieldset>
  );
}

export type FreightBreakdown={baseAmount:number|null;services:{key:string;label:string;amount:number|null}[];pending:string[];knownSubtotal:number};
export function FreightDetails({ breakdown, processing, distanceMiles }: { breakdown: FreightBreakdown; processing: number | null; distanceMiles?: number }) {
  const equipmentNote = pickupEquipmentNote(breakdown.services);
  return (
    <div className="pv-freight-breakdown">
      <h3>Quotation details</h3>
      <dl>
        <div><dt>Recycling processing</dt><dd>{processing !== null ? money(processing) : "Pending review"}</dd></div>
        <div><dt>{pickupDistanceLabel}</dt><dd>{formatPickupDistance(distanceMiles)}</dd></div>
        <div><dt>Base pickup transportation</dt><dd>{breakdown.baseAmount === null ? "Pending review" : money(breakdown.baseAmount)}</dd></div>
        {breakdown.services.map(item => (
          <div key={item.key}>
            <dt>{item.label}</dt>
            <dd>{item.amount === null ? "Pending review" : money(item.amount)}</dd>
          </div>
        ))}
        <div>
          <dt>{breakdown.pending.length || processing === null ? "Known charges subtotal" : "Total before applicable taxes"}</dt>
          <dd>{money(breakdown.knownSubtotal + (processing ?? 0))}</dd>
        </div>
      </dl>
      {equipmentNote && <p>{equipmentNote}</p>}
      {breakdown.pending.length > 0 && (
        <>
          <p>Not a complete total. The following require confirmation:</p>
          <ul>{breakdown.pending.map(item => <li key={item}>{item}</li>)}</ul>
        </>
      )}
      <p>Applicable taxes are separate. Changed shipment measurements or service needs require revised pricing.</p>
    </div>
  );
}
