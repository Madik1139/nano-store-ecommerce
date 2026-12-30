import { describe, expect, it } from "vitest";
import {
  extractUniqueColors,
  filterProducts,
  getProductTotalStock,
  getVariantStockStatus,
  hasActiveAdultAudience,
  resolveActiveGalleryImages,
  sortProducts,
} from "@/lib/domain/catalog";
import { MOCK_PRODUCTS } from "@/lib/repositories/mock-data";

describe("catalog domain rules", () => {
  it("hides adult audience switcher when no active adult product exists", () => {
    expect(hasActiveAdultAudience(MOCK_PRODUCTS)).toBe(false);

    const withAdult = [
      ...MOCK_PRODUCTS,
      {
        ...MOCK_PRODUCTS[0]!,
        id: "prod-adult-test",
        audience: "WOMEN_ADULT" as const,
      },
    ];
    expect(hasActiveAdultAudience(withAdult)).toBe(true);
  });

  it("extracts unique active colors preserving order", () => {
    const clara = MOCK_PRODUCTS.find((p) => p.slug === "clara-smocked-floral-midi-dress")!;
    const colors = extractUniqueColors(clara);
    expect(colors.map((c) => c.colorName)).toEqual(["Sky Blue", "Blossom Pink"]);
  });

  it("computes stock totals and variant stock status labels", () => {
    const safa = MOCK_PRODUCTS.find((p) => p.slug === "safa-linen-ribbon-culotte-pants")!;
    expect(getProductTotalStock(safa)).toBe(0);

    expect(getVariantStockStatus(0)).toEqual({ state: "out", label: "Habis", stock: 0 });
    expect(getVariantStockStatus(2)).toEqual({ state: "low", label: "Sisa 2 pcs", stock: 2 });
    expect(getVariantStockStatus(8)).toEqual({ state: "available", label: "Tersedia", stock: 8 });
  });

  it("switches active gallery image index when matching color is selected", () => {
    const clara = MOCK_PRODUCTS.find((p) => p.slug === "clara-smocked-floral-midi-dress")!;
    const skyResult = resolveActiveGalleryImages(clara.images, "Sky Blue");
    expect(skyResult.activeImageIndex).toBe(0);

    const pinkResult = resolveActiveGalleryImages(clara.images, "Blossom Pink");
    expect(pinkResult.activeImageIndex).toBe(1);

    const fallbackResult = resolveActiveGalleryImages(clara.images, "Warna Tidak Ada");
    expect(fallbackResult.activeImageIndex).toBe(0);
  });

  it("filters products by category, age, color, query, and price range", () => {
    const dresses = filterProducts(MOCK_PRODUCTS, { category: "dress" });
    expect(dresses.every((p) => p.categorySlug === "dress")).toBe(true);
    expect(dresses.length).toBeGreaterThan(0);

    const lilacItems = filterProducts(MOCK_PRODUCTS, { color: "Lilac" });
    expect(lilacItems.length).toBeGreaterThan(0);

    const queryItems = filterProducts(MOCK_PRODUCTS, { q: "corduroy" });
    expect(queryItems.map((p) => p.slug)).toEqual(["kaira-corduroy-pinafore-tee-set"]);

    const priceItems = filterProducts(MOCK_PRODUCTS, { minPrice: 100000, maxPrice: 120000 });
    expect(priceItems.every((p) => p.basePrice >= 100000 && p.basePrice <= 120000)).toBe(true);
  });

  it("sorts products by price ascending and descending", () => {
    const asc = sortProducts(MOCK_PRODUCTS, "price_asc");
    expect(asc[0]!.basePrice).toBeLessThanOrEqual(asc[asc.length - 1]!.basePrice);

    const desc = sortProducts(MOCK_PRODUCTS, "price_desc");
    expect(desc[0]!.basePrice).toBeGreaterThanOrEqual(desc[desc.length - 1]!.basePrice);
  });
});
