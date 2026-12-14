import { calibratedBusinessCaseData } from "./calibrated-recovery";
import { dataOrSeed } from "../../server/business-case/store";
import { currentMonthlyPrices } from "../../server/metal-prices/store";
import { pricePerTonne, type EffectivePrices } from "../our-solution/model";
import reference from "../../data/our-solution-parameters.json";
import type { Parameters } from "../our-solution/parameters";
import type { MasterData } from "./types";

const benchmarks: Record<string, string> = {
  SILVER: "Silver", COPPER: "Copper", SILICON: "Silicon", ALUMINUM: "Aluminium", GLASS: "Glass",
};

// Only overlay the public scenario. Keep versioned inputs and recovery factors intact.
export function pricedBusinessCase(data: MasterData, usd: EffectivePrices, workbook: Parameters = reference as Parameters) {
  const materials = data.materials.map(material => {
    const quote = usd[benchmarks[material.code]];
    if (!quote) return material;
    const currency = workbook.meta.currency ?? "USD";
    return {
      ...material, currency, priceUnit: currency + "/metric ton",
      benchmarkPrice: pricePerTonne(quote.price, quote.unit, workbook),
    };
  });
  const metalDates = [...new Set(Object.values(usd).map(q => q.asOf).filter(date => date.length === 10))].sort();
  return { ...calibratedBusinessCaseData({ ...data, materials }), metalDates };
}

export async function loadJapanBusinessCase() {
  const [{ activeOurSolutionDataOrSeed }, { japanBusinessCaseProfile }, prices] = await Promise.all([
    import('../../server/our-solution/store'),
    import('./japan-profile'),
    currentMonthlyPrices(),
  ]);
  const { data } = await activeOurSolutionDataOrSeed('JP');
  const profile = japanBusinessCaseProfile(data);
  return { ...profile, data: pricedBusinessCase(profile.data, prices, data) };
}

export async function loadMasterData(regionCode?: unknown) {
  if (regionCode === 'JP') return (await loadJapanBusinessCase()).data;
  const [data, prices] = await Promise.all([dataOrSeed(), currentMonthlyPrices()]);
  return pricedBusinessCase(data, prices);
}
