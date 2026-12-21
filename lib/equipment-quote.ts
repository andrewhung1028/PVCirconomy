// Percentages and person-days have up to two decimal places. Round each
// discounted line to USD cents before summing, as on the Odoo quotation.
type Line = { price: number; quantity: number };
export function lineCents({ price, quantity }: Line, discount = 0) {
  const base = BigInt(Math.round(price * 100)) * BigInt(Math.round(quantity * 100));
  const rate = BigInt(10000 - Math.round(discount * 100));
  return Number((base * rate + 500000n) / 1000000n);
}

export function equipmentComparison(lines: Line[], discount: number, source: { currency: string; msrp: number | null }) {
  const cents = lines.reduce((sum, line) => sum + lineCents(line, discount), 0);
  const priceDiffers = source.currency === "USD" && source.msrp !== null && Math.round(source.msrp * 100) !== cents;
  return { equipmentTotal: cents / 100, priceDiffers };
}
