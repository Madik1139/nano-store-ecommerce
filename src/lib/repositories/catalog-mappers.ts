import type {
  Banner,
  Category,
  Product,
  ProductImage,
  ProductVariant,
  StoreSetting,
} from "@prisma/client";
import type {
  BannerDTO,
  CategoryDTO,
  ProductDTO,
  ProductImageDTO,
  ProductVariantDTO,
  SizeChartData,
  StoreConfigDTO,
} from "@/lib/domain/types";

export const EMPTY_SIZE_CHART: SizeChartData = {
  title: "Panduan Ukuran",
  note: "Hubungi admin untuk detail ukuran lebih lanjut.",
  headers: ["Ukuran", "Usia"],
  rows: [],
};

export type PrismaProductWithRelations = Product & {
  category: Pick<Category, "id" | "name" | "slug">;
  variants: ProductVariant[];
  images: ProductImage[];
};

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isStringMatrix(value: unknown): value is string[][] {
  return Array.isArray(value) && value.every((row) => isStringArray(row));
}

export function mapPrismaSizeChart(raw: unknown): SizeChartData {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return EMPTY_SIZE_CHART;
  }

  const candidate = raw as Record<string, unknown>;
  const title =
    typeof candidate.title === "string" && candidate.title.trim().length > 0
      ? candidate.title
      : EMPTY_SIZE_CHART.title;
  const note = typeof candidate.note === "string" ? candidate.note : EMPTY_SIZE_CHART.note;
  const headers = isStringArray(candidate.headers)
    ? candidate.headers
    : EMPTY_SIZE_CHART.headers;
  const rows = isStringMatrix(candidate.rows) ? candidate.rows : EMPTY_SIZE_CHART.rows;

  return { title, note, headers, rows };
}

export function mapPrismaBannerToDTO(banner: Banner): BannerDTO {
  return {
    id: banner.id,
    eyebrow: banner.eyebrow ?? "Koleksi Anak Perempuan 5–12 Tahun",
    title: banner.title,
    subtitle: banner.subtitle,
    ctaText: banner.ctaText,
    ctaUrl: banner.ctaUrl,
    secondaryCtaText: banner.secondaryCtaText ?? undefined,
    secondaryCtaUrl: banner.secondaryCtaUrl ?? undefined,
    desktopImageUrl: banner.desktopImageUrl,
    mobileImageUrl: banner.mobileImageUrl,
    sortOrder: banner.sortOrder,
    isActive: banner.isActive,
  };
}

export function mapPrismaCategoryToDTO(category: Category): CategoryDTO {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    audience: category.audience,
    sortOrder: category.sortOrder,
    isActive: category.isActive,
    description: category.description ?? undefined,
  };
}

export function mapPrismaVariantToDTO(variant: ProductVariant): ProductVariantDTO {
  return {
    id: variant.id,
    productId: variant.productId,
    sku: variant.sku,
    colorName: variant.colorName,
    colorHex: variant.colorHex,
    sizeLabel: variant.sizeLabel,
    ageLabel: variant.ageLabel,
    priceOverride: variant.priceOverride,
    stock: variant.stock,
    isActive: variant.isActive,
  };
}

export function mapPrismaImageToDTO(
  image: ProductImage,
  productName: string
): ProductImageDTO {
  const fallbackAlt = image.colorName
    ? `${productName} warna ${image.colorName}`
    : productName;

  return {
    id: image.id,
    productId: image.productId,
    url: image.url,
    alt: image.alt.trim().length > 0 ? image.alt : fallbackAlt,
    colorName: image.colorName,
    isPrimary: image.isPrimary,
    sortOrder: image.sortOrder,
  };
}

export function mapPrismaProductToDTO(
  product: PrismaProductWithRelations
): ProductDTO {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    material: product.material,
    careInstructions: product.careInstructions,
    audience: product.audience,
    categoryId: product.categoryId,
    categoryName: product.category.name,
    categorySlug: product.category.slug,
    basePrice: product.basePrice,
    compareAtPrice: product.compareAtPrice,
    weightGram: product.weightGram,
    sizeChart: mapPrismaSizeChart(product.sizeChartJson),
    isFeatured: product.isFeatured,
    isNewArrival: product.isNewArrival,
    isBestSeller: product.isBestSeller,
    isActive: product.isActive,
    createdAt: product.createdAt.toISOString(),
    variants: product.variants.map(mapPrismaVariantToDTO),
    images: product.images.map((img) => mapPrismaImageToDTO(img, product.name)),
  };
}

export function mapPrismaStoreSettingToDTO(setting: StoreSetting): StoreConfigDTO {
  return {
    storeName: setting.storeName,
    announcementText: setting.announcementText,
    whatsappNumber: setting.whatsappNumber,
    shopeeUrl: setting.shopeeUrl,
    tiktokUrl: setting.tiktokUrl,
    originLabel: setting.originLabel,
    returnPolicyText: setting.returnPolicyText,
  };
}
