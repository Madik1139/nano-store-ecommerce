import { describe, expect, it } from "vitest";
import {
  EMPTY_SIZE_CHART,
  mapPrismaBannerToDTO,
  mapPrismaCategoryToDTO,
  mapPrismaProductToDTO,
  mapPrismaSizeChart,
  mapPrismaStoreSettingToDTO,
} from "@/lib/repositories/catalog-mappers";

describe("catalog-mappers", () => {
  it("maps valid and invalid size chart JSON safely", () => {
    const valid = mapPrismaSizeChart({
      title: "Chart Dress",
      note: "Catatan",
      headers: ["Ukuran", "LD"],
      rows: [["S", "68"]],
    });
    expect(valid.title).toBe("Chart Dress");
    expect(valid.rows).toEqual([["S", "68"]]);

    expect(mapPrismaSizeChart(null)).toEqual(EMPTY_SIZE_CHART);
    expect(mapPrismaSizeChart(["bad"])).toEqual(EMPTY_SIZE_CHART);
    expect(mapPrismaSizeChart({ headers: [123], rows: "bad" })).toEqual(EMPTY_SIZE_CHART);
  });

  it("maps banner, category, store setting, and product relations to DTOs", () => {
    const banner = mapPrismaBannerToDTO({
      id: "b1",
      title: "Hero",
      subtitle: "Sub",
      eyebrow: null,
      ctaText: "Belanja",
      ctaUrl: "/katalog",
      secondaryCtaText: null,
      secondaryCtaUrl: null,
      desktopImageUrl: "/desktop.jpg",
      mobileImageUrl: "/mobile.jpg",
      sortOrder: 1,
      isActive: true,
    });
    expect(banner.eyebrow).toBe("Koleksi Anak Perempuan 5–12 Tahun");
    expect(banner.secondaryCtaText).toBeUndefined();

    const category = mapPrismaCategoryToDTO({
      id: "c1",
      name: "Dress",
      slug: "dress",
      description: null,
      audience: "KIDS_GIRL",
      sortOrder: 1,
      isActive: true,
    });
    expect(category.description).toBeUndefined();

    const createdAt = new Date("2026-12-30T08:00:00.000Z");
    const product = mapPrismaProductToDTO({
      id: "p1",
      name: "Clara Dress",
      slug: "clara-dress",
      description: "Desc",
      material: "Katun",
      careInstructions: "Cuci dingin",
      audience: "KIDS_GIRL",
      categoryId: "c1",
      category: { id: "c1", name: "Dress", slug: "dress" },
      basePrice: 149000,
      compareAtPrice: 185000,
      weightGram: 250,
      sizeChartJson: {
        title: "Dress",
        note: "Toleransi 1-2 cm",
        headers: ["Size"],
        rows: [["S"]],
      },
      isFeatured: true,
      isNewArrival: true,
      isBestSeller: false,
      isActive: true,
      createdAt,
      updatedAt: createdAt,
      variants: [
        {
          id: "v1",
          productId: "p1",
          sku: "SKU-1",
          colorName: "Sky Blue",
          colorHex: "#38BDF8",
          sizeLabel: "S",
          ageLabel: "5–6 Thn",
          priceOverride: null,
          stock: 4,
          isActive: true,
        },
      ],
      images: [
        {
          id: "i1",
          productId: "p1",
          url: "https://res.cloudinary.com/demo/image/upload/a.jpg",
          alt: "",
          colorName: "Sky Blue",
          isPrimary: true,
          sortOrder: 1,
        },
      ],
    });

    expect(product.createdAt).toBe("2026-12-30T08:00:00.000Z");
    expect(product.categoryName).toBe("Dress");
    expect(product.images[0]?.alt).toBe("Clara Dress warna Sky Blue");

    const storeConfig = mapPrismaStoreSettingToDTO({
      id: "default",
      storeName: "NANO STORE",
      announcementText: "Info",
      whatsappNumber: "6281234567890",
      shopeeUrl: "https://shopee.co.id/storenano",
      tiktokUrl: "https://www.tiktok.com/@nanostore",
      originSubdistrictId: "123",
      originLabel: "Tambun Selatan",
      activeCouriersJson: ["jne"],
      manualTransferEnabled: true,
      midtransEnabled: false,
      midtransMode: "SANDBOX",
      paymentExpiryHours: 6,
      uniqueCodeEnabled: true,
      returnPolicyText: "Retur 2x24 jam",
      telegramChatId: null,
      notificationEmail: null,
      updatedAt: createdAt,
    });
    expect(storeConfig.originLabel).toBe("Tambun Selatan");
  });
});
