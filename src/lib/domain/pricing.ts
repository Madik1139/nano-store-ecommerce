export interface OrderItemPricingInput {
  unitPrice: number;
  quantity: number;
}

export interface OrderTotalsInput {
  items: OrderItemPricingInput[];
  shippingCost: number;
  uniqueCode?: number;
}

export interface OrderTotalsResult {
  subtotal: number;
  shippingCost: number;
  uniqueCode: number;
  totalAmount: number;
}

export function calculateDiscountPercent(
  basePrice: number,
  compareAtPrice: number | null | undefined
): number {
  if (!compareAtPrice || compareAtPrice <= basePrice || basePrice < 0) {
    return 0;
  }
  return Math.round(((compareAtPrice - basePrice) / compareAtPrice) * 100);
}

export function resolveVariantPrice(
  basePrice: number,
  priceOverride: number | null | undefined
): number {
  if (typeof priceOverride === "number" && Number.isFinite(priceOverride) && priceOverride >= 0) {
    return Math.round(priceOverride);
  }
  return Math.max(0, Math.round(basePrice));
}

export function getProductPriceRange(
  basePrice: number,
  variants: ReadonlyArray<{ priceOverride: number | null; isActive?: boolean }>
): { minPrice: number; maxPrice: number } {
  const activeVariants = variants.filter((variant) => variant.isActive !== false);
  if (activeVariants.length === 0) {
    const rounded = Math.max(0, Math.round(basePrice));
    return { minPrice: rounded, maxPrice: rounded };
  }

  const prices = activeVariants.map((variant) =>
    resolveVariantPrice(basePrice, variant.priceOverride)
  );
  return {
    minPrice: Math.min(...prices),
    maxPrice: Math.max(...prices),
  };
}

export function calculateOrderTotals({
  items,
  shippingCost,
  uniqueCode = 0,
}: OrderTotalsInput): OrderTotalsResult {
  const subtotal = items.reduce((sum, item) => {
    const safePrice = Math.max(0, Math.round(item.unitPrice));
    const safeQty = Math.max(0, Math.floor(item.quantity));
    return sum + safePrice * safeQty;
  }, 0);

  const safeShippingCost = Math.max(0, Math.round(shippingCost));
  const safeUniqueCode = Math.max(0, Math.round(uniqueCode));

  return {
    subtotal,
    shippingCost: safeShippingCost,
    uniqueCode: safeUniqueCode,
    totalAmount: subtotal + safeShippingCost + safeUniqueCode,
  };
}
