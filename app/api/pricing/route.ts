import { activePricing } from "../../../server/pricing/store";
import { pricingMarket } from "../../../lib/pricing-rules";
import { publicRecyclingEstimates } from "../../../lib/recycling-availability";
import { staffSession } from "../../../server/auth/microsoft";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (!publicRecyclingEstimates) {
    const staff = await staffSession();
    if (!staff || !["admin", "sales", "viewer"].includes(staff.adminRole)) {
      return Response.json({ error: "estimates_paused" }, { status: 503, headers });
    }
  }
  const market = pricingMarket(new URL(request.url).searchParams.get("market"));
  try {
    return Response.json(await activePricing(market), { headers });
  } catch {
    return Response.json({ error: "pricing_unavailable" }, { status: 503, headers });
  }
}
