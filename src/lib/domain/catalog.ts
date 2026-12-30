import { STORE_DEFAULTS } from "@/lib/constants";
import { calculateDiscountPercent } from "@/lib/domain/pricing";
import type {
  CatalogFilterParams,
  CatalogSortOption,
  ColorOption,
  ProductDTO,
  ProductImageDTO,
  VariantStockStatus,
} from "@/lib/domain/types";

function normalizeAgeToken(value: string): string {
  return value
    .toLowerCase()
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, "");
}

export function hasActiveAdultAudience(products: ReadonlyArray<ProductDTO>): boolean {
  return products.some((product) => product.isActive && product.audience === "WOMEN_ADULT");
}

export function extractUniqueColors(product: ProductDTO): ColorOption[] {
  const seen = new Set<string>();
  const colors: ColorOption[] = [];

  for (const variant of product.variants) {
    if (!variant.isActive) continue;
    const key = variant.colorName.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    colors.push({
      colorName: variant.colorName,
      colorHex: variant.colorHex,
    });
  }

  return colors;
}

export function extractAvailableColorsFromProducts(
  products: ReadonlyArray<ProductDTO>
): ColorOption[] {
  const seen = new Set<string>();
  const colors: ColorOption[] = [];

  for (const product of products) {
    if (!product.isActive) continue;
    for (const color of extractUniqueColors(product)) {
      const key = color.colorName.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      colors.push(color);
    }
  }

  return colors;
}

export function getProductTotalStock(product: ProductDTO): number {
  return product.variants.reduce((total, variant) => {
    if (!variant.isActive) return total;
    return total + Math.max(0, variant.stock);
  }, 0);
}

export function getVariantStockStatus(stock: number): VariantStockStatus {
  const safeStock = Math.max(0, Math.floor(stock));
  if (safeStock === 0) {
    return {
      state: "out",
      label: "Habis",
      stock: 0,
    };
  }
  if (safeStock <= STORE_DEFAULTS.LOW_STOCK_THRESHOLD) {
    return {
      state: "low",
      label: `Sisa ${safeStock} pcs`,
      stock: safeStock,
    };
  }
  return {
    state: "available",
    label: "Tersedia",
    stock: safeStock,
  };
}

export function resolveActiveGalleryImages(
  images: ReadonlyArray<ProductImageDTO>,
  selectedColorName: string | null
): { orderedImages: ProductImageDTO[]; activeImageIndex: number } {
  const sorted = [...images].sort((a, b) => {
    if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
    return a.sortOrder - b.sortOrder;
  });

  if (!selectedColorName || sorted.length === 0) {
    return { orderedImages: sorted, activeImageIndex: 0 };
  }

  const target = selectedColorName.trim().toLowerCase();
  const matchIndex = sorted.findIndex(
    (img) => img.colorName && img.colorName.trim().toLowerCase() === target
  );

  return {
    orderedImages: sorted,
    activeImageIndex: matchIndex >= 0 ? matchIndex : 0,
  };
}

export function filterProducts(
  products: ReadonlyArray<ProductDTO>,
  filters: CatalogFilterParams
): ProductDTO[] {
  const query = filters.q?.trim().toLowerCase() ?? "";
  const categorySlug = filters.category?.trim().toLowerCase() ?? "";
  const ageToken = filters.age ? normalizeAgeToken(filters.age) : "";
  const colorTarget = filters.color?.trim().toLowerCase() ?? "";

  return products.filter((product) => {
    if (!product.isActive) return false;

    if (filters.audience && product.audience !== filters.audience) {
      return false;
    }

    if (categorySlug && product.categorySlug.toLowerCase() !== categorySlug) {
      return false;
    }

    if (query) {
      const haystack = [
        product.name,
        product.description,
        product.material,
        product.categoryName,
        ...product.variants.map((variant) => variant.colorName),
      ]
        .join(" ")
        .toLowerCase();

      if (!haystack.includes(query)) {
        return false;
      }
    }

    if (ageToken) {
      const matchesAge = product.variants.some((variant) => {
        if (!variant.isActive || !variant.ageLabel) return false;
        return normalizeAgeToken(variant.ageLabel).includes(ageToken);
      });
      if (!matchesAge) return false;
    }

    if (colorTarget) {
      const matchesColor = product.variants.some(
        (variant) =>
          variant.isActive && variant.colorName.trim().toLowerCase() === colorTarget
      );
      if (!matchesColor) return false;
    }

    if (typeof filters.minPrice === "number" && product.basePrice < filters.minPrice) {
      return false;
    }

    if (typeof filters.maxPrice === "number" && product.basePrice > filters.maxPrice) {
      return false;
    }

    if (filters.tag === "new" && !product.isNewArrival) {
      return false;
    }

    if (filters.tag === "bestseller" && !product.isBestSeller) {
      return false;
    }

    if (
      filters.tag === "sale" &&
      calculateDiscountPercent(product.basePrice, product.compareAtPrice) <= 0
    ) {
      return false;
    }

    return true;
  });
}

export function sortProducts(
  products: ReadonlyArray<ProductDTO>,
  sort: CatalogSortOption = "newest"
): ProductDTO[] {
  const copy = [...products];

  switch (sort) {
    case "price_asc":
      return copy.sort((a, b) => a.basePrice - b.basePrice);
    case "price_desc":
      return copy.sort((a, b) => b.basePrice - a.basePrice);
    case "bestseller":
      return copy.sort((a, b) => {
        if (a.isBestSeller !== b.isBestSeller) return a.isBestSeller ? -1 : 1;
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
    case "newest":
    default:
      return copy.sort((a, b) => {
        if (a.isNewArrival !== b.isNewArrival) return a.isNewArrival ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
      });
  }
}
