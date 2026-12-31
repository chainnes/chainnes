/** Canonical prices and Free-tier limits. Edit this file, then run `npm run sync-config`. */
export const PRICING = {
  currency: "USD",
  free: {
    id: "free",
    name: "Free",
    priceMonthly: 0,
    priceYearly: 0,
    unlimitedStories: true,
    publishOrExportPerMonth: 1,
    layerIds: ["weather", "air", "satellite", "pins", "summary", "threshold", "trend", "card", "chart", "map", "share", "embed", "email"],
    blockIds: ["weather", "air", "satellite", "pins", "summary", "threshold", "trend", "card", "chart", "map", "share", "embed", "email"],
    templateIds: ["barangay-heat", "air-quality", "garden-planner", "rain-flood", "green-space", "ai-footprint", "watershed-canopy", "solar-microgrid"]
  },
  pro: {
    id: "pro",
    name: "Pro",
    tag: "Founding member price",
    priceMonthly: 9,
    priceYearly: 79,
    unlimitedStories: true,
    publishOrExportPerMonth: null,
    layerIds: ["weather", "air", "satellite", "pins", "summary", "threshold", "trend", "card", "chart", "map", "share", "embed", "email"],
    blockIds: ["weather", "air", "satellite", "pins", "summary", "threshold", "trend", "card", "chart", "map", "share", "embed", "email"],
    templateIds: ["barangay-heat", "air-quality", "garden-planner", "rain-flood", "green-space", "ai-footprint", "watershed-canopy", "solar-microgrid"]
  }
};

export function planFor(userPlan) {
  return userPlan === "pro" ? PRICING.pro : PRICING.free;
}

export function monthKey(date = new Date()) {
  return date.toISOString().slice(0, 7);
}
