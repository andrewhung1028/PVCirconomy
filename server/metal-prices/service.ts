import reference from '../../data/our-solution-parameters.json';
import type { EffectivePrices } from '../../lib/our-solution/model';
import { parameterCurrency, type Parameters } from '../../lib/our-solution/parameters';

const day = 86_400_000;
const iso = (date: number) => new Date(date).toISOString().slice(0, 10);

export function previousMonthEnd(now = new Date()) {
  const taipei = new Date(now.getTime() + 8 * 3_600_000);
  return iso(Date.UTC(taipei.getUTCFullYear(), taipei.getUTCMonth(), 0));
}

function lastWeekday(end: string) {
  const weekday = new Date(end).getUTCDay();
  return iso(Date.parse(end) - (weekday === 0 ? 2 : weekday === 6 ? 1 : 0) * day);
}

const benchmarks = {
  Silver: { unit: 'USD/troy oz', source: 'XAG/USD spot via currency-api' },
  Copper: { unit: 'USD/metric ton', source: 'LME copper 3-month via Westmetall' },
  Silicon: { unit: 'USD/metric ton', source: 'SMM silicon metal East China #553' },
  Aluminium: { unit: 'USD/metric ton', source: 'LME aluminium cash via Westmetall' },
};
type Metal = keyof typeof benchmarks;
export const metals = Object.keys(benchmarks) as Metal[];
type Quote = { price: number; as_of: string };
export type PriceRow = Quote & { metal: Metal; unit: string; source: string; month_end: string; fetched_at: string };
export type PriceStore = { latest: (end: string, completeOnly?: boolean) => Promise<PriceRow[]>; save: (rows: PriceRow[]) => Promise<void> };

// Verified against the dated currency-api file, both Westmetall tables and SMM's
// daily average for product 201812270002. Also usable during a build without Neon.
const initialMonth = '2026-11-30';
const initialUSD = { Silver: 44.24668771, Copper: 12173, Silicon: 1493.11, Aluminium: 2929 };

export function silverUrls(date: string) {
  return [
    `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${date}/v1/currencies/xag.json`,
    `https://${date}.currency-api.pages.dev/v1/currencies/xag.json`,
  ];
}
export const siliconUrl = 'https://www.metal.com/Silicon/201812270002';
export function westmetallUrl(metal: 'Aluminium' | 'Copper', end: string) {
  const field = metal === 'Aluminium' ? 'LME_Al_cash' : 'LME_Cu_cash';
  return `https://www.westmetall.com/en/markdaten.php?action=table&field=${field}&year=${end.slice(0, 4)}`;
}

const validDate = (value: string) => /^\d{4}-\d\d-\d\d$/.test(value) && Number.isFinite(Date.parse(value)) && iso(Date.parse(value)) === value;
const validPrice = (value: number) => Number.isFinite(value) && value > 0;
export function parseSilver(value: unknown): Quote {
  const v = value as {date?: string; xag?: {usd?: number}};
  if (!v?.date || !validDate(v.date) || !v.xag?.usd || !validPrice(v.xag.usd)) throw Error('invalid_silver');
  return { price: v.xag.usd, as_of: v.date };
}

function closingQuote(quotes: Quote[], end: string) {
  // Allow market holidays, but never accept a current-month or stale history row.
  const quote = quotes.filter(q => q.as_of <= end && q.as_of >= iso(Date.parse(end) - 10 * day))
    .sort((a, b) => b.as_of.localeCompare(a.as_of))[0];
  if (!quote || !validPrice(quote.price)) throw Error('month_end_price_missing');
  return quote;
}

export function parseWestmetall(html: string, metal: 'Aluminium' | 'Copper', end: string) {
  const quotes: Quote[] = [];
  for (const row of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...row[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(m => m[1].replace(/<[^>]+>/g, '').replace(/&nbsp;|&#160;/g, ' ').trim());
    const text = cells[0] ?? '';
    const numeric = text.match(/^(\d{1,2})[.](\d{1,2})[.](\d{4})$/);
    const timestamp = numeric ? Date.UTC(+numeric[3], +numeric[2] - 1, +numeric[1])
      : /^\d{1,2}\. [A-Za-z]+ \d{4}$/.test(text) ? Date.parse(text + ' UTC') : NaN;
    if (!Number.isFinite(timestamp)) continue;
    const price = Number((cells[metal === 'Aluminium' ? 1 : 2] ?? '').replace(/[,\s]/g, ''));
    quotes.push({ price, as_of: iso(timestamp) });
  }
  return closingQuote(quotes, end);
}

export function parseSilicon(html: string, end: string) {
  // SMM embeds its daily history as JSON in the server-rendered price page.
  const quotes: Quote[] = [];
  for (const [record] of html.replaceAll('\\"', '"').matchAll(/\{[^{}]*"product_id"\s*:\s*"201812270002"[^{}]*\}/g)) {
    try {
      const row = JSON.parse(record);
      if (row.unit === 'USD/tonne' && validDate(row.renew_date)) {
        quotes.push({ as_of: row.renew_date, price: Number(row.average) });
      }
    } catch { /* Ignore unrelated page fragments. */ }
  }
  return closingQuote(quotes, end);
}

export function monthlyPrices(rows: PriceRow[], end: string): EffectivePrices {
  // USGS publishes the cement proxy annually. It is independent of the metal feeds.
  const prices: EffectivePrices = {
    Glass: { price: Number(reference.assumptions[5].Glass[1]), unit: 'USD/metric ton', source: 'USGS U.S. cement mill value', asOf: '2025' },
  };
  for (const metal of metals) {
    const row = rows.filter(r => r.metal === metal && r.unit === benchmarks[metal].unit && validPrice(r.price)
        && validDate(r.month_end) && r.month_end <= end && validDate(r.as_of) && r.as_of <= r.month_end
        && r.as_of.slice(0, 7) === r.month_end.slice(0, 7))
      .sort((a, b) => b.month_end.localeCompare(a.month_end))[0];
    if (row && row.month_end >= initialMonth) {
      prices[metal] = { price: row.price, unit: row.unit, source: row.source, asOf: row.as_of };
    } else if (end >= initialMonth) {
      prices[metal] = { ...benchmarks[metal], price: initialUSD[metal], asOf: initialMonth };
    }
  }
  return prices;
}

export function applyMarketPrices(p: Parameters, usd: EffectivePrices): EffectivePrices {
  const prices: EffectivePrices = {};
  for (const metal of [...metals, 'Glass']) {
    const [, base, unit, source] = p.assumptions[5][metal];
    const quote = usd[metal];
    const local = parameterCurrency(p);
    const fx = unit === quote?.unit ? 1 : p.meta.localPerUSD;
    if (quote && fx && fx > 0 && (unit === quote.unit || unit === quote.unit.replace('USD/', local + '/'))) {
      prices[metal] = { ...quote, price: quote.price * fx, unit: String(unit) };
    } else {
      prices[metal] = { price: Number(base), unit: String(unit), source: String(source), workbookValue: true, asOf: p.meta.extractedAt.slice(0, 10) };
    }
  }
  return prices;
}

async function fetchQuote(metal: Metal, end: string, fetcher: typeof fetch) {
  async function get(url: string) {
    const response = await fetcher(url, { signal: AbortSignal.timeout(10000), cache: 'no-store' });
    if (!response.ok) throw Error('http_' + response.status);
    return response;
  }
  if (metal === 'Silver') {
    const date = lastWeekday(end);
    for (const url of silverUrls(date)) {
      try {
        const quote = parseSilver(await (await get(url)).json());
        if (quote.as_of === date) return quote;
      } catch { /* Try the dated mirror. */ }
    }
    throw Error('silver_sources_failed');
  }
  if (metal === 'Silicon') return parseSilicon(await (await get(siliconUrl)).text(), end);
  return parseWestmetall(await (await get(westmetallUrl(metal, end))).text(), metal, end);
}

export async function refreshMetalPrices(store: PriceStore, fetcher: typeof fetch = fetch, now = new Date()) {
  const end = previousMonthEnd(now);
  const last = await store.latest(end);
  const current = monthlyPrices(last, end);
  const saved: PriceRow[] = [];
  const status: Record<string, string> = {};
  const pending = metals.filter(m => !last.some(r => r.metal === m && r.month_end === end));
  await Promise.all(pending.map(async metal => {
    try {
      const quote = await fetchQuote(metal, end, fetcher);
      const base = current[metal]?.price ?? initialUSD[metal];
      if (quote.price < base * 0.5 || quote.price > base * 2) {
        status[metal] = 'rejected: outside 0.5–2× last good price';
        return;
      }
      saved.push({ metal, ...quote, ...benchmarks[metal], month_end: end, fetched_at: now.toISOString() });
      status[metal] = 'updated';
    } catch {
      status[metal] = 'fetch failed, retained previous quote';
    }
  }));
  if (saved.length) await store.save(saved);
  return { monthEnd: end, skipped: !pending.length, updated: saved.length, status };
}
