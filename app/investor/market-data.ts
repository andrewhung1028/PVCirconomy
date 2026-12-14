import { pricePerTonne, type EffectivePrices } from "../../lib/our-solution/model";
import type { Parameters } from "../../lib/our-solution/parameters";

// Extend the 2025 average installation pace through September 2026.
const estimateQ3 = (end2025:number, added2025:number) => end2025 + added2025 * 9 / 12;
const world = {name:"World", code:"World", gw:estimateQ3(2973, 698), unit:"GW", estimated:true};
const markets = [
  {name:"United States", code:"US", gw:310, unit:"GWdc", estimated:false, x:29, y:31},
  {name:"European Union", code:"EU", gw:estimateQ3(406, 65.7), unit:"GW", estimated:true, x:54, y:26},
  {name:"Turkey", code:"TR", gw:estimateQ3(26, 4.7), unit:"GW", estimated:true, x:59, y:33},
  {name:"India", code:"IN", gw:estimateQ3(180.5, 55.9), unit:"GW", estimated:true, x:71.5, y:43},
  {name:"China", code:"CN", gw:estimateQ3(1463.5, 415), unit:"GW", estimated:true, x:77, y:34},
  {name:"Japan", code:"JP", gw:estimateQ3(102.7, 5.7), unit:"GW", estimated:true, x:85.5, y:34},
  {name:"Brazil", code:"BR", gw:estimateQ3(66, 13.8), unit:"GW", estimated:true, x:35, y:61},
  {name:"Australia", code:"AU", gw:48_809_825 / 1e6, unit:"GW", estimated:false, x:86, y:73},
];

const materials = [
  ["Glass", "Mt"], ["Aluminium", "Mt"], ["Silicon", "kt"],
  ["Copper", "kt"], ["EVA", "kt"], ["Silver", "t"],
] as const;

function summarize<T extends typeof world>(market:T, parameters: Parameters, prices: EffectivePrices) {
  const moduleTonnes = market.gw * 1e9 / 300 * 20 / 1000;
  const rows = materials.map(([key, unit]) => {
    const [share, price, currencyUnit] = parameters.assumptions[5][key];
    const quote = prices[key];
    const perTonne = pricePerTonne(quote?.price ?? Number(price), quote?.unit ?? String(currencyUnit), parameters);
    const tonnes = moduleTonnes * Number(share);
    return {label:key === "Aluminium" ? "Aluminum" : key, unit, tonnes,
      percent:Number((Number(share) * 100).toFixed(2)), value:tonnes * perTonne};
  });
  return {...market, rows, total:rows.reduce((sum, row)=>sum+row.value, 0)};
}

export function marketValues(data: Parameters, prices: EffectivePrices) {
  const dates = [...new Set(Object.values(prices).map(p => p.asOf).filter(d => d.length === 10))].sort();
  return {
    world: summarize(world, data, prices),
    markets: markets.map(m => summarize(m, data, prices)),
    dates: dates.join(" / "),
  };
}
export type Market = ReturnType<typeof marketValues>["world"];
