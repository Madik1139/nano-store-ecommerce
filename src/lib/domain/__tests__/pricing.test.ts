import { describe, expect, it } from "vitest";
import {
  calculateDiscountPercent,
  calculateOrderTotals,
  getProductPriceRange,
  resolveVariantPrice,
} from "@/lib/domain/pricing";

describe("pricing domain rules", () => {
  it("calculates rounded discount percentage when compareAtPrice is higher", () => {
    expect(calculateDiscountPercent(149000, 185000)).toBe(19);
    expect(calculateDiscountPercent(100000, 200000)).toBe(50);
    expect(calculateDiscountPercent(150000, 150000)).toBe(0);
    expect(calculateDiscountPercent(150000, 120000)).toBe(0);
    expect(calculateDiscountPercent(150000, null)).toBe(0);
  });

  it("resolves variant price override or falls back to basePrice", () => {
    expect(resolveVariantPrice(149000, null)).toBe(149000);
    expect(resolveVariantPrice(149000, 159000)).toBe(159000);
    expect(resolveVariantPrice(149000, 0)).toBe(0);
  });

  it("computes min and max price range across active variants", () => {
    const range = getProductPriceRange(140000, [
      { priceOverride: null, isActive: true },
      { priceOverride: 155000, isActive: true },
      { priceOverride: 99000, isActive: false },
    ]);
    expect(range).toEqual({ minPrice: 140000, maxPrice: 155000 });
  });

  it("calculates order subtotal and grand total including shipping and unique code", () => {
    const totals = calculateOrderTotals({
      items: [
        { unitPrice: 149000, quantity: 2 },
        { unitPrice: 115000, quantity: 1 },
      ],
      shippingCost: 18000,
      uniqueCode: 247,
    });

    expect(totals).toEqual({
      subtotal: 413000,
      shippingCost: 18000,
      uniqueCode: 247,
      totalAmount: 431247,
    });
  });
});
