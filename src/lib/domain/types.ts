import type { Audience, CatalogSortOption, OrderStatus } from "@/lib/constants";

export type { Audience, CatalogSortOption, OrderStatus };

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  audience: Audience;
  sortOrder: number;
  isActive: boolean;
  description?: string;
}

export interface ProductVariantDTO {
  id: string;
  productId: string;
  sku: string;
  colorName: string;
  colorHex: string;
  sizeLabel: string;
  ageLabel: string | null;
  priceOverride: number | null;
  stock: number;
  isActive: boolean;
}

export interface ProductImageDTO {
  id: string;
  productId: string;
  url: string;
  alt: string;
  colorName: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

export interface SizeChartData {
  title: string;
  note: string;
  headers: string[];
  rows: string[][];
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  material: string;
  careInstructions: string;
  audience: Audience;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  basePrice: number;
  compareAtPrice: number | null;
  weightGram: number;
  sizeChart: SizeChartData;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  createdAt: string;
  variants: ProductVariantDTO[];
  images: ProductImageDTO[];
}

export interface BannerDTO {
  id: string;
  title: string;
  subtitle: string;
  eyebrow: string;
  ctaText: string;
  ctaUrl: string;
  secondaryCtaText?: string;
  secondaryCtaUrl?: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export interface StoreConfigDTO {
  storeName: string;
  announcementText: string;
  whatsappNumber: string;
  shopeeUrl: string;
  tiktokUrl: string;
  originLabel: string;
  returnPolicyText: string;
}

export interface CatalogFilterParams {
  q?: string;
  category?: string;
  age?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  audience?: Audience;
  sort?: CatalogSortOption;
  tag?: "new" | "bestseller" | "sale";
}

export interface ColorOption {
  colorName: string;
  colorHex: string;
}

export type VariantStockState = "available" | "low" | "out";

export interface VariantStockStatus {
  state: VariantStockState;
  label: string;
  stock: number;
}
