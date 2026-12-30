import type {
  BannerDTO,
  CategoryDTO,
  ProductDTO,
  StoreConfigDTO,
} from "@/lib/domain/types";
import {
  MOCK_BANNERS,
  MOCK_CATEGORIES,
  MOCK_PRODUCTS,
  MOCK_STORE_CONFIG,
} from "@/lib/repositories/mock-data";
import { prismaCatalogRepository } from "@/lib/repositories/prisma-catalog-repository";

export interface CatalogRepository {
  getBanners(): Promise<BannerDTO[]>;
  getCategories(): Promise<CategoryDTO[]>;
  getActiveProducts(): Promise<ProductDTO[]>;
  getProductBySlug(slug: string): Promise<ProductDTO | null>;
  getStoreConfig(): Promise<StoreConfigDTO>;
}

export class MockCatalogRepository implements CatalogRepository {
  async getBanners(): Promise<BannerDTO[]> {
    return MOCK_BANNERS.filter((banner) => banner.isActive).sort(
      (a, b) => a.sortOrder - b.sortOrder
    );
  }

  async getCategories(): Promise<CategoryDTO[]> {
    return MOCK_CATEGORIES.filter((category) => category.isActive).sort(
      (a, b) => a.sortOrder - b.sortOrder
    );
  }

  async getActiveProducts(): Promise<ProductDTO[]> {
    return MOCK_PRODUCTS.filter((product) => product.isActive);
  }

  async getProductBySlug(slug: string): Promise<ProductDTO | null> {
    const normalized = slug.trim().toLowerCase();
    return (
      MOCK_PRODUCTS.find(
        (product) => product.isActive && product.slug.toLowerCase() === normalized
      ) ?? null
    );
  }

  async getStoreConfig(): Promise<StoreConfigDTO> {
    return MOCK_STORE_CONFIG;
  }
}

export const catalogRepository: CatalogRepository = prismaCatalogRepository;
