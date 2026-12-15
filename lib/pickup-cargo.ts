import { estimatedLineArea, estimatedLineWeight, type QuoteLine } from "./batch-quote";
import type { PricingRules } from "./pricing-rules";
import { defaultTransportLimits, type CargoPallet, type PickupDetails, type TransportLimits } from "./pickup";

const LB_PER_KG = 2.2046226218, MM_PER_IN = 25.4;

function dimensions(line: QuoteLine, rules: PricingRules) {
  const factor = line.dimensionUnit === "in" ? MM_PER_IN : 1;
  const model = line.selectedModel;
  if (model?.length_mm && model?.width_mm) return { lengthMm: model.length_mm, widthMm: model.width_mm };
  if (line.length && line.width) {
    const lengthMm = Number(line.length) * factor, widthMm = Number(line.width) * factor;
    if (Number.isFinite(lengthMm) && Number.isFinite(widthMm) && lengthMm > 0 && widthMm > 0)
      return { lengthMm, widthMm };
  }
  const area = estimatedLineArea(line, rules);
  return area && area > 0 ? { lengthMm: area * 1000, widthMm: 1000 } : null;
}

export function cargoTotals(
  lines: QuoteLine[], rules: PricingRules, pickup?: PickupDetails, limits: TransportLimits = defaultTransportLimits,
) {
  const quantity = lines.reduce((n, line) => n + Number(line.quantity), 0);
  const estimatedPalletCount = lines.reduce((n, line) => n + Math.ceil(Number(line.quantity) / limits.maxPanelsPerPallet), 0);
  // Only use a valid count while the customer edits the field.
  const count = pickup?.palletCount && Number.isInteger(pickup.palletCount) &&
    pickup.palletCount > 0 && pickup.palletCount <= 1000000 ? pickup.palletCount : estimatedPalletCount;
  const estimatedPallets: CargoPallet[] = [];
  let panelWeightLb = 0, allWeights = true, allDimensions = true;
  let maxLength = 0, maxWidth = 0;
  for (const line of lines) {
    const panelsOnLine = Number(line.quantity);
    const weight = estimatedLineWeight(line, rules);
    if (!weight) allWeights = false;
    else panelWeightLb += weight.kg * panelsOnLine * LB_PER_KG;

    const size = dimensions(line, rules);
    if (!size) {
      allDimensions = false;
      continue;
    }
    const lengthIn = size.lengthMm / MM_PER_IN, widthIn = size.widthMm / MM_PER_IN;
    maxLength = Math.max(maxLength, lengthIn);
    maxWidth = Math.max(maxWidth, widthIn);
    for (let remaining = panelsOnLine; remaining > 0; remaining -= limits.maxPanelsPerPallet) {
      const panels = Math.min(limits.maxPanelsPerPallet, remaining);
      estimatedPallets.push({
        lengthIn, widthIn, panels,
        heightIn: panels * limits.panelThicknessMm / MM_PER_IN,
        weightLb: weight ? weight.kg * panels * LB_PER_KG + limits.palletTareLb : null,
      });
    }
  }
  const estimatedWeightLb = allWeights ? panelWeightLb : null;
  const estimatedGrossWeightLb = allWeights ? panelWeightLb + count * limits.palletTareLb : null;
  const weightLb = pickup?.grossWeightLb ?? estimatedGrossWeightLb;
  let pallets: CargoPallet[] | null = null;
  if (allDimensions || (pickup?.lengthIn && pickup.widthIn)) {
    // If the entered count changes the layout, allow for the largest panel footprint.
    // Otherwise keep the per-model layout. Each measured dimension overrides just that axis.
    const sameLayout = allDimensions && count === estimatedPalletCount;
    pallets = Array.from({ length: count }, (_, i) => {
      const estimated = sameLayout ? estimatedPallets[i] : undefined;
      const panels = estimated?.panels ?? Math.floor(quantity / count) + (i < quantity % count ? 1 : 0);
      return {
        panels,
        lengthIn: pickup?.lengthIn ?? estimated?.lengthIn ?? maxLength,
        widthIn: pickup?.widthIn ?? estimated?.widthIn ?? maxWidth,
        heightIn: pickup?.heightIn ?? panels * limits.panelThicknessMm / MM_PER_IN,
        weightLb: weightLb == null ? null : pickup?.grossWeightLb != null || !estimated
          ? weightLb / count : estimated.weightLb,
      };
    });
  }
  return {
    quantity, estimatedWeightLb, estimatedGrossWeightLb, estimatedPalletCount, pallets, weightLb,
    weightSource: pickup?.grossWeightLb != null ? "customer override" : "panel and pallet estimate",
  };
}
