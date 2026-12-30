import { describe, expect, it, vi } from "vitest";
import type { CatalogRepository } from "@/lib/repositories/catalog-repository";
import {
  MOCK_BANNERS,
  MOCK_CATEGORIES,
  MOCK_PRODUCTS,
  MOCK_STORE_CONFIG,
} from "@/lib/repositories/mock-data";
import { createProductService } from "@/lib/services/product-service";

function createMockRepo(overrides: Partial<CatalogRepository> = {}): CatalogRepository {
  return {
    getBanners: async () => MOCK_BANNERS,
    getCategories: async () => MOCK_CATEGORIES,
    getActiveProducts: async () => MOCK_PRODUCTS,
    getProductBySlug: async (slug) =>
      MOCK_PRODUCTS.find((product) => product.slug === slug) ?? null,
    getStoreConfig: async () => MOCK_STORE_CONFIG,
    ...overrides,
  };
}

describe("productService", () => {
  it("returns homepage sections and hides adult tab when zero adult products exist", async () => {
    const service = createProductService(createMockRepo());
    const data = await service.getHomepageData();

    expect(data.heroBanner?.id).toBe("banner-1");
    expect(data.categories.length).toBe(4);
    expect(data.newArrivals.length).toBeGreaterThan(0);
    expect(data.bestSellers.length).toBeGreaterThan(0);
    expect(data.showAdultTab).toBe(false);
  });

  it("shows adult tab when at least one active adult product is returned", async () => {
    const service = createProductService(
      createMockRepo({
        getActiveProducts: async () => [
          ...MOCK_PRODUCTS,
          {
            ...MOCK_PRODUCTS[0]!,
            id: "prod-adult-1",
            slug: "mom-linen-dress",
            audience: "WOMEN_ADULT",
          },
        ],
      })
    );

    const data = await service.getHomepageData();
    expect(data.showAdultTab).toBe(true);
  });

  it("returns filtered catalog products and related items on PDP", async () => {
    const service = createProductService(createMockRepo());
    const catalog = await service.getCatalogData({ category: "setelan", sort: "price_asc" });
    expect(catalog.products.every((p) => p.categorySlug === "setelan")).toBe(true);
    expect(catalog.totalCount).toBe(catalog.products.length);

    const pdp = await service.getProductDetailData("clara-smocked-floral-midi-dress");
    expect(pdp).not.toBeNull();
    expect(pdp!.product.slug).toBe("clara-smocked-floral-midi-dress");
    expect(pdp!.relatedProducts.every((p) => p.id !== pdp!.product.id)).toBe(true);

    const missing = await service.getProductDetailData("slug-tidak-ada");
    expect(missing).toBeNull();
  });

  it("runs lazy expiry check on PDP and refreshes product stock when orders expire", async () => {
    const getProductBySlug = vi
      .fn<CatalogRepository["getProductBySlug"]>()
      .mockResolvedValueOnce(MOCK_PRODUCTS[0]!)
      .mockResolvedValueOnce({
        ...MOCK_PRODUCTS[0]!,
        variants: MOCK_PRODUCTS[0]!.variants.map((v, idx) =>
          idx === 0 ? { ...v, stock: v.stock + 2 } : v
        ),
      });

    const expireStaleOrders = vi.fn(async () => ({
      expiredCount: 1,
      expiredOrderIds: ["ord-expired"],
    }));

    const service = createProductService(createMockRepo({ getProductBySlug }), {
      expireStaleOrders,
    });

    const pdp = await service.getProductDetailData(MOCK_PRODUCTS[0]!.slug);
    expect(expireStaleOrders).toHaveBeenCalledWith({
      variantIds: MOCK_PRODUCTS[0]!.variants.map((v) => v.id),
    });
    expect(getProductBySlug).toHaveBeenCalledTimes(2);
    expect(pdp?.product.variants[0]?.stock).toBe(MOCK_PRODUCTS[0]!.variants[0]!.stock + 2);
  });
});
