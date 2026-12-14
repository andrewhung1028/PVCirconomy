import type { EffectivePrices } from "../../lib/our-solution/model";

// PV Circonomy's equipment price and ten-line expansion example.
export const linePrice = 1_000_000;
export const expansionLines = 10;
export const mwPerLine = 100;

// Finished-product yields per MW. Pricing factors apply to sales, never to the shared quotes.
export function companyMaterials(prices: EffectivePrices, gramsPerOunce: number,
  panel: { kgPerMw: number; aluminiumShare: number; panelsPerMw: number },
) {
  const silverKg = 28.5;
  const silverSalePrice = prices.Silver.price * 0.99;
  const customerSilverPrice = prices.Silver.price * 0.95;
  const row = (source: string, product: string, tonnes: number, unitPrice: number) =>
    ({ source, product, tonnes, unitPrice, amount: tonnes * unitPrice });
  const copper = row("Copper", "99% copper", 0.5985, prices.Copper.price);
  const glass = row("Glass", "Glass pozzolan", 43.89, prices.Glass.price);
  const silicon = row("Silicon", "Metallurgical silicon", 1.9953, prices.Silicon.price);
  const products = [
    row("Silver", "99% Silver", silverKg / 1000, silverSalePrice * 1e6 / gramsPerOunce),
    copper, glass, silicon,
  ];
  const sum = (rows: typeof products) => rows.reduce((total, item) => total + item.amount, 0);
  const inputTonnes = panel.kgPerMw / 1000;
  const finished = [
    row("Silver", "95% Silver", silverKg / 1000, customerSilverPrice * 1e6 / gramsPerOunce),
    row("Aluminum", "Recycled aluminum", inputTonnes * panel.aluminiumShare, prices.Aluminium.price),
    copper, glass, silicon,
  ];
  const fee = row("Recycling fees", "Panel processing ($10/panel)", inputTonnes, 10 * panel.panelsPerMw / inputTonnes);
  const sales = sum(finished);
  const customer = {
    silverSalePrice: customerSilverPrice, rows: [fee, ...finished],
    fees: fee.amount, sales, total: fee.amount + sales, silver: finished[0].amount,
  };
  return { products, perMW: sum(products), silverKg, silverSalePrice, prices, customer };
}

export function revenueByYear(deliveries: number[], perMW: number, soldPercent: number) {
  const perLine = perMW * mwPerLine * soldPercent / 100;
  function sales(lines: number, supplyYears: number) {
    const equipment = lines * linePrice;
    const materials = supplyYears * perLine;
    return { equipment, materials, total: equipment + materials };
  }

  // One sale at delivery. Each line supplies material every year starting the next year.
  let installed = 0;
  let supplyYears = 0;
  return deliveries.map((delivered, index) => {
    const supplying = installed;
    installed += delivered;
    supplyYears += supplying;
    return {
      year: index + 1, delivered, installed, supplying,
      annual: sales(delivered, supplying),
      cumulative: sales(installed, supplyYears),
    };
  });
}
