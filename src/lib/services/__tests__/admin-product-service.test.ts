import { describe, expect, it, vi } from "vitest";
import type { AdminCatalogRepository } from "@/lib/repositories/admin-catalog-repository";
import { MOCK_PRODUCTS } from "@/lib/repositories/mock-data";
import { createAdminProductService } from "@/lib/services/admin-product-service";

describe("adminProductService", () => {
  it("delegates create vs update based on presence of id", async () => {
    const sampleProduct = MOCK_PRODUCTS[0]!;
    const sampleVariant = sampleProduct.variants[0]!;
    const catalogRepo: AdminCatalogRepository = {
      listProducts: vi.fn(async () => [sampleProduct]),
      getProductById: vi.fn(async () => sampleProduct),
      createProduct: vi.fn(async () => sampleProduct),
      updateProduct: vi.fn(async () => sampleProduct),
      setProductActive: vi.fn(async () => ({ ...sampleProduct, isActive: false })),
      deleteOrDeactivateProduct: vi.fn(async () => ({
        deleted: false,
        deactivated: true,
        message: "Dinonaktifkan",
      })),
      updateVariantStock: vi.fn(async (variantId, stock) => ({
        ...sampleVariant,
        id: variantId,
        stock,
      })),
      listSizeChartTemplates: vi.fn(async () => []),
      upsertSizeChartTemplate: vi.fn(),
      deleteSizeChartTemplate: vi.fn(),
    };

    const service = createAdminProductService({
      catalogRepo,
      contentRepo: { listCategories: vi.fn(async () => []) },
    });

    const basePayload = {
      name: "Test Dress",
      slug: "test-dress",
      description: "Desc test",
      material: "Katun",
      careInstructions: "Cuci dingin",
      audience: "KIDS_GIRL" as const,
      categoryId: "cat-1",
      basePrice: 120000,
      compareAtPrice: null,
      weightGram: 250,
      sizeChart: { title: "SC", note: "", headers: ["U", "LD"], rows: [["S", "68"]] },
      isFeatured: false,
      isNewArrival: true,
      isBestSeller: false,
      isActive: true,
      images: [{ url: "/a.jpg", alt: "a", colorName: null, isPrimary: true, sortOrder: 1 }],
      variants: [
        {
          sku: "TST-1",
          colorName: "Sky",
          colorHex: "#38BDF8",
          sizeLabel: "S",
          ageLabel: "5–6 Thn",
          priceOverride: null,
          stock: 3,
          isActive: true,
        },
      ],
    };

    await service.upsertProduct(basePayload);
    expect(catalogRepo.createProduct).toHaveBeenCalledTimes(1);

    await service.upsertProduct({ ...basePayload, id: "prod-1" });
    expect(catalogRepo.updateProduct).toHaveBeenCalledWith("prod-1", expect.anything());

    const updatedVar = await service.updateVariantStock("var-1", 12);
    expect(updatedVar.stock).toBe(12);
  });
});
