// PV Circonomy's equipment price and ten-line expansion example.
export const linePrice = 1_000_000;
export const expansionLines = 10;
export const mwPerLine = 100;
export const copper = { product: "99% copper", tonnes: 0.5985, amount: 7019 };
export const silicon = { product: "Metallurgical silicon", tonnes: 1.9953, amount: 2993 };

// Finished product quantities from the investor page's ten-line table, normalized to 1 MW.
// Copper and silicon retain the June 2026 values. Only silver and glass are repriced.
export function companyMaterials(silverPerOunce: number, cementPerTonne: number, gramsPerOunce: number) {
  const silverKg = 28.5;
  const silverPriceFactor = 0.99; // Price per ounce of product, independent of purity.
  const silverSalePrice = silverPerOunce * silverPriceFactor;
  const glassTonnes = 43.89;
  const products = [
    { product: "Silver · 99% of XAG/USD", tonnes: silverKg / 1000, amount: silverKg * 1000 / gramsPerOunce * silverSalePrice },
    copper,
    { product: "Glass pozzolan", tonnes: glassTonnes, amount: glassTonnes * cementPerTonne },
    silicon,
  ];
  const perMW = products.reduce((sum, row) => sum + row.amount, 0);
  return { products, perMW, silverKg, silverSalePrice, silverPerOunce, cementPerTonne };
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
