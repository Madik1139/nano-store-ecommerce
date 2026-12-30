import type { Prisma } from "@prisma/client";
import { POLICY_TEXT, STORE_DEFAULTS } from "@/lib/constants";
import { prisma } from "@/lib/db";
import type {
  BannerDTO,
  CategoryDTO,
  ProductDTO,
  StoreConfigDTO,
} from "@/lib/domain/types";
import type { CatalogRepository } from "@/lib/repositories/catalog-repository";
import {
  mapPrismaBannerToDTO,
  mapPrismaCategoryToDTO,
  mapPrismaProductToDTO,
  mapPrismaStoreSettingToDTO,
} from "@/lib/repositories/catalog-mappers";

const DEFAULT_FALLBACK_CONFIG: StoreConfigDTO = {
  storeName: STORE_DEFAULTS.STORE_NAME,
  announcementText: POLICY_TEXT.NO_CANCEL_REMINDER,
  whatsappNumber: STORE_DEFAULTS.DEFAULT_WHATSAPP_NUMBER,
  shopeeUrl: "https://shopee.co.id/storenano",
  tiktokUrl: "https://www.tiktok.com/@nanostore.official",
  originLabel: "Bekasi",
  returnPolicyText: POLICY_TEXT.RETURN_POLICY_SUMMARY,
};

const PRODUCT_INCLUDE = {
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  variants: {
    where: { isActive: true },
    orderBy: [{ colorName: "asc" }, { sku: "asc" }],
  },
  images: {
    orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
  },
} satisfies Prisma.ProductInclude;

export class PrismaCatalogRepository implements CatalogRepository {
  async getBanners(): Promise<BannerDTO[]> {
    const rows = await prisma.banner.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    return rows.map(mapPrismaBannerToDTO);
  }

  async getCategories(): Promise<CategoryDTO[]> {
    const rows = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    return rows.map(mapPrismaCategoryToDTO);
  }

  async getActiveProducts(): Promise<ProductDTO[]> {
    const rows = await prisma.product.findMany({
      where: { isActive: true },
      include: PRODUCT_INCLUDE,
      orderBy: { createdAt: "desc" },
    });
    return rows.map(mapPrismaProductToDTO);
  }

  async getProductBySlug(slug: string): Promise<ProductDTO | null> {
    const normalized = slug.trim().toLowerCase();
    if (!normalized) {
      return null;
    }

    const row = await prisma.product.findFirst({
      where: {
        slug: normalized,
        isActive: true,
      },
      include: PRODUCT_INCLUDE,
    });

    if (!row) {
      return null;
    }

    return mapPrismaProductToDTO(row);
  }

  async getStoreConfig(): Promise<StoreConfigDTO> {
    const setting = await prisma.storeSetting.findUnique({
      where: { id: "default" },
    });

    if (!setting) {
      return DEFAULT_FALLBACK_CONFIG;
    }

    return mapPrismaStoreSettingToDTO(setting);
  }
}

export const prismaCatalogRepository = new PrismaCatalogRepository();
