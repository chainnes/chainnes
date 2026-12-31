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
    layerIds: ["temperature", "wind", "rain", "pm25", "satellite", "drawings"],
    templateIds: ["manila-air", "province-rain"]
  },
  pro: {
    id: "pro",
    name: "Pro",
    tag: "Founding member price",
    priceMonthly: 9,
    priceYearly: 79,
    unlimitedStories: true,
    publishOrExportPerMonth: null,
    layerIds: ["temperature", "wind", "rain", "pm25", "satellite", "terrain", "drawings"],
    templateIds: ["manila-air", "province-rain", "typhoon-path", "tree-cover"]
  }
};

export function planFor(userPlan) {
  return userPlan === "pro" ? PRICING.pro : PRICING.free;
}

export function monthKey(date = new Date()) {
  return date.toISOString().slice(0, 7);
}
