import { STORE_DEFAULTS } from "@/lib/constants";

export interface WeightedOrderItem {
  weightGram: number;
  quantity: number;
}

export function calculateTotalWeightGram(items: ReadonlyArray<WeightedOrderItem>): number {
  const rawTotal = items.reduce((sum, item) => {
    const safeWeight =
      Number.isFinite(item.weightGram) && item.weightGram > 0
        ? Math.round(item.weightGram)
        : STORE_DEFAULTS.DEFAULT_WEIGHT_GRAM;
    const safeQty = Math.max(0, Math.floor(item.quantity));
    return sum + safeWeight * safeQty;
  }, 0);

  if (rawTotal <= 0) {
    return STORE_DEFAULTS.MIN_SHIPPING_WEIGHT_GRAM;
  }

  return Math.max(STORE_DEFAULTS.MIN_SHIPPING_WEIGHT_GRAM, rawTotal);
}

export function buildShippingCacheKey(
  originSubdistrictId: string,
  destinationSubdistrictId: string,
  weightGram: number,
  couriers: ReadonlyArray<string>
): string {
  const normalizedCouriers = [...new Set(couriers.map((c) => c.trim().toLowerCase()))]
    .filter(Boolean)
    .sort()
    .join(",");

  const safeWeight = Math.max(STORE_DEFAULTS.MIN_SHIPPING_WEIGHT_GRAM, Math.round(weightGram));
  return `${originSubdistrictId.trim()}:${destinationSubdistrictId.trim()}:${safeWeight}:${normalizedCouriers}`;
}
