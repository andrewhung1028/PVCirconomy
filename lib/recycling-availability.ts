// One build-time switch for public processing estimates and their API routes.
// Staff quotations and orders against existing quotes remain available.
export const publicRecyclingEstimates = process.env.NEXT_PUBLIC_RECYCLING_ESTIMATES === "true";
