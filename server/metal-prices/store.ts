import { database } from '../db/client';
import { applyMarketPrices, metals, monthlyPrices, previousMonthEnd, type PriceRow, type PriceStore } from './service';
import type { Parameters } from '../../lib/our-solution/parameters';

let initializing: Promise<void> | null = null;
async function initialize() {
  if (!initializing) initializing = (async () => {
    const sql = database();
    await sql.transaction([
      sql`SELECT pg_advisory_xact_lock(1842741038)`,
      sql`CREATE TABLE IF NOT EXISTS pv_metal_prices(id uuid PRIMARY KEY, metal text NOT NULL, price double precision NOT NULL, unit text NOT NULL, source text NOT NULL, as_of date NOT NULL, fetched_at timestamptz NOT NULL DEFAULT now())`,
      // Legacy weekly quotes remain in history, with no month_end.
      sql`ALTER TABLE pv_metal_prices ADD COLUMN IF NOT EXISTS month_end date`,
      sql`CREATE UNIQUE INDEX IF NOT EXISTS pv_metal_month_end ON pv_metal_prices(metal, month_end)`,
    ]);
  })().catch(error => { initializing = null; throw error; });
  return initializing;
}

export const metalPriceStore: PriceStore = {
  async latest(end, completeOnly = false) {
    await initialize();
    const sql = database();
    // Cron can resume partial imports. Public models switch together once all four quotes arrive.
    return await sql`SELECT DISTINCT ON (metal) metal, price, unit, source, as_of::text, month_end::text, fetched_at
      FROM pv_metal_prices WHERE month_end <= ${end}::date
      AND (NOT ${completeOnly}::boolean OR month_end IN (
        SELECT month_end FROM pv_metal_prices WHERE metal = ANY(${metals}::text[])
        GROUP BY month_end HAVING count(DISTINCT metal) = ${metals.length}
      ))
      ORDER BY metal, month_end DESC` as PriceRow[];
  },
  async save(rows) {
    await initialize();
    const sql = database();
    await sql`INSERT INTO pv_metal_prices(id,metal,price,unit,source,as_of,month_end,fetched_at)
      SELECT gen_random_uuid(),r.metal,r.price,r.unit,r.source,r.as_of,r.month_end,r.fetched_at
      FROM jsonb_to_recordset(${JSON.stringify(rows)}::jsonb) AS r(metal text,price double precision,unit text,source text,as_of date,month_end date,fetched_at timestamptz)
      ON CONFLICT (metal, month_end) DO NOTHING`;
  },
};

export async function currentMonthlyPrices() {
  const end = previousMonthEnd();
  const rows = await metalPriceStore.latest(end, true).catch(() => []);
  return monthlyPrices(rows, end);
}

export async function effectiveMetalPrices(p: Parameters) {
  return applyMarketPrices(p, await currentMonthlyPrices());
}
