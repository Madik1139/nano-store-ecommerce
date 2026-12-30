import type { Prisma } from "@prisma/client";
import type { Audience } from "@/lib/constants";
import { prisma } from "@/lib/db";
import type { ProductDTO, ProductVariantDTO } from "@/lib/domain/types";
import { NotFoundError, ValidationError } from "@/lib/errors";
import {
  mapPrismaProductToDTO,
  mapPrismaVariantToDTO,
} from "@/lib/repositories/catalog-mappers";
import type {
  UpsertProductInput,
  UpsertSizeChartTemplateInput,
} from "@/lib/validations/admin";

export interface SizeChartTemplateDTO {
  id: string;
  name: string;
  audience: Audience;
  headers: string[];
  rows: string[][];
}

export interface DeleteProductResult {
  deleted: boolean;
  deactivated: boolean;
  message: string;
}

export interface AdminCatalogRepository {
  listProducts(): Promise<ProductDTO[]>;
  getProductById(id: string): Promise<ProductDTO | null>;
  createProduct(input: UpsertProductInput): Promise<ProductDTO>;
  updateProduct(id: string, input: UpsertProductInput): Promise<ProductDTO>;
  setProductActive(id: string, isActive: boolean): Promise<ProductDTO>;
  deleteOrDeactivateProduct(id: string): Promise<DeleteProductResult>;
  updateVariantStock(variantId: string, stock: number): Promise<ProductVariantDTO>;
  listSizeChartTemplates(): Promise<SizeChartTemplateDTO[]>;
  upsertSizeChartTemplate(
    input: UpsertSizeChartTemplateInput
  ): Promise<SizeChartTemplateDTO>;
  deleteSizeChartTemplate(id: string): Promise<void>;
}

const ADMIN_PRODUCT_INCLUDE = {
  category: { select: { id: true, name: true, slug: true } },
  variants: { orderBy: [{ colorName: "asc" }, { sku: "asc" }] },
  images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
} satisfies Prisma.ProductInclude;

function toInputJson(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

function parseStringArray(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.filter((item): item is string => typeof item === "string") : [];
}

function parseStringMatrix(raw: unknown): string[][] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((row): row is string[] =>
    Array.isArray(row) && row.every((cell) => typeof cell === "string")
  );
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

function ensureSinglePrimaryImage(images: UpsertProductInput["images"]) {
  const hasPrimary = images.some((img) => img.isPrimary);
  return images.map((img, index) => ({
    ...img,
    isPrimary: hasPrimary ? img.isPrimary && images.findIndex((i) => i.isPrimary) === index : index === 0,
    sortOrder: index + 1,
  }));
}

export class PrismaAdminCatalogRepository implements AdminCatalogRepository {
  async listProducts(): Promise<ProductDTO[]> {
    const rows = await prisma.product.findMany({
      include: ADMIN_PRODUCT_INCLUDE,
      orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
    });
    return rows.map(mapPrismaProductToDTO);
  }

  async getProductById(id: string): Promise<ProductDTO | null> {
    const row = await prisma.product.findUnique({
      where: { id },
      include: ADMIN_PRODUCT_INCLUDE,
    });
    return row ? mapPrismaProductToDTO(row) : null;
  }

  async createProduct(input: UpsertProductInput): Promise<ProductDTO> {
    const normalizedImages = ensureSinglePrimaryImage(input.images);

    try {
      const created = await prisma.product.create({
        data: {
          name: input.name,
          slug: input.slug,
          description: input.description,
          material: input.material,
          careInstructions: input.careInstructions,
          audience: input.audience,
          categoryId: input.categoryId,
          basePrice: input.basePrice,
          compareAtPrice: input.compareAtPrice,
          weightGram: input.weightGram,
          sizeChartJson: toInputJson(input.sizeChart),
          isFeatured: input.isFeatured,
          isNewArrival: input.isNewArrival,
          isBestSeller: input.isBestSeller,
          isActive: input.isActive,
          images: {
            create: normalizedImages.map((img) => ({
              url: img.url,
              alt: img.alt || `${input.name}${img.colorName ? ` warna ${img.colorName}` : ""}`,
              colorName: img.colorName,
              isPrimary: img.isPrimary,
              sortOrder: img.sortOrder,
            })),
          },
          variants: {
            create: input.variants.map((variant) => ({
              sku: variant.sku.trim().toUpperCase(),
              colorName: variant.colorName,
              colorHex: variant.colorHex.toUpperCase(),
              sizeLabel: variant.sizeLabel,
              ageLabel: variant.ageLabel,
              priceOverride: variant.priceOverride,
              stock: variant.stock,
              isActive: variant.isActive,
            })),
          },
        },
        include: ADMIN_PRODUCT_INCLUDE,
      });
      return mapPrismaProductToDTO(created);
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ValidationError(
          "Slug produk atau SKU varian sudah digunakan oleh produk lain."
        );
      }
      throw error;
    }
  }

  async updateProduct(id: string, input: UpsertProductInput): Promise<ProductDTO> {
    const normalizedImages = ensureSinglePrimaryImage(input.images);

    try {
      const updated = await prisma.$transaction(async (tx) => {
        const existing = await tx.product.findUnique({
          where: { id },
          include: {
            variants: {
              include: { _count: { select: { orderItems: true } } },
            },
          },
        });

        if (!existing) {
          throw new NotFoundError("Produk tidak ditemukan.");
        }

        await tx.product.update({
          where: { id },
          data: {
            name: input.name,
            slug: input.slug,
            description: input.description,
            material: input.material,
            careInstructions: input.careInstructions,
            audience: input.audience,
            categoryId: input.categoryId,
            basePrice: input.basePrice,
            compareAtPrice: input.compareAtPrice,
            weightGram: input.weightGram,
            sizeChartJson: toInputJson(input.sizeChart),
            isFeatured: input.isFeatured,
            isNewArrival: input.isNewArrival,
            isBestSeller: input.isBestSeller,
            isActive: input.isActive,
          },
        });

        // Replace images cleanly
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: normalizedImages.map((img) => ({
            productId: id,
            url: img.url,
            alt: img.alt || `${input.name}${img.colorName ? ` warna ${img.colorName}` : ""}`,
            colorName: img.colorName,
            isPrimary: img.isPrimary,
            sortOrder: img.sortOrder,
          })),
        });

        // Preserve variants referenced by historical OrderItems
        const keptIds = new Set<string>();
        const existingById = new Map(existing.variants.map((v) => [v.id, v]));
        const existingBySku = new Map(
          existing.variants.map((v) => [v.sku.toUpperCase(), v])
        );

        for (const variant of input.variants) {
          const normalizedSku = variant.sku.trim().toUpperCase();
          const matched =
            (variant.id ? existingById.get(variant.id) : undefined) ??
            existingBySku.get(normalizedSku);

          if (matched) {
            keptIds.add(matched.id);
            await tx.productVariant.update({
              where: { id: matched.id },
              data: {
                sku: normalizedSku,
                colorName: variant.colorName,
                colorHex: variant.colorHex.toUpperCase(),
                sizeLabel: variant.sizeLabel,
                ageLabel: variant.ageLabel,
                priceOverride: variant.priceOverride,
                stock: variant.stock,
                isActive: variant.isActive,
              },
            });
          } else {
            const createdVariant = await tx.productVariant.create({
              data: {
                productId: id,
                sku: normalizedSku,
                colorName: variant.colorName,
                colorHex: variant.colorHex.toUpperCase(),
                sizeLabel: variant.sizeLabel,
                ageLabel: variant.ageLabel,
                priceOverride: variant.priceOverride,
                stock: variant.stock,
                isActive: variant.isActive,
              },
            });
            keptIds.add(createdVariant.id);
          }
        }

        for (const oldVariant of existing.variants) {
          if (keptIds.has(oldVariant.id)) continue;
          if (oldVariant._count.orderItems > 0) {
            await tx.productVariant.update({
              where: { id: oldVariant.id },
              data: { isActive: false },
            });
          } else {
            await tx.productVariant.delete({ where: { id: oldVariant.id } });
          }
        }

        return tx.product.findUniqueOrThrow({
          where: { id },
          include: ADMIN_PRODUCT_INCLUDE,
        });
      });

      return mapPrismaProductToDTO(updated);
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ValidationError(
          "Slug produk atau SKU varian sudah digunakan oleh produk lain."
        );
      }
      throw error;
    }
  }

  async setProductActive(id: string, isActive: boolean): Promise<ProductDTO> {
    const existing = await prisma.product.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      throw new NotFoundError("Produk tidak ditemukan.");
    }

    const updated = await prisma.product.update({
      where: { id },
      data: { isActive },
      include: ADMIN_PRODUCT_INCLUDE,
    });
    return mapPrismaProductToDTO(updated);
  }

  async deleteOrDeactivateProduct(id: string): Promise<DeleteProductResult> {
    const existing = await prisma.product.findUnique({
      where: { id },
      include: {
        variants: {
          include: { _count: { select: { orderItems: true } } },
        },
      },
    });

    if (!existing) {
      throw new NotFoundError("Produk tidak ditemukan.");
    }

    const hasOrderHistory = existing.variants.some((v) => v._count.orderItems > 0);
    if (hasOrderHistory) {
      await prisma.product.update({
        where: { id },
        data: { isActive: false },
      });
      return {
        deleted: false,
        deactivated: true,
        message:
          "Produk memiliki riwayat pesanan sehingga dinonaktifkan agar arsip transaksi tetap aman.",
      };
    }

    await prisma.product.delete({ where: { id } });
    return {
      deleted: true,
      deactivated: false,
      message: "Produk berhasil dihapus.",
    };
  }

  async updateVariantStock(variantId: string, stock: number): Promise<ProductVariantDTO> {
    const existing = await prisma.productVariant.findUnique({
      where: { id: variantId },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundError("Varian produk tidak ditemukan.");
    }

    const updated = await prisma.productVariant.update({
      where: { id: variantId },
      data: { stock: Math.max(0, Math.floor(stock)) },
    });
    return mapPrismaVariantToDTO(updated);
  }

  async listSizeChartTemplates(): Promise<SizeChartTemplateDTO[]> {
    const rows = await prisma.sizeChartTemplate.findMany({
      orderBy: [{ audience: "asc" }, { name: "asc" }],
    });
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      audience: row.audience,
      headers: parseStringArray(row.headersJson),
      rows: parseStringMatrix(row.rowsJson),
    }));
  }

  async upsertSizeChartTemplate(
    input: UpsertSizeChartTemplateInput
  ): Promise<SizeChartTemplateDTO> {
    try {
      const saved = input.id
        ? await prisma.sizeChartTemplate.update({
            where: { id: input.id },
            data: {
              name: input.name,
              audience: input.audience,
              headersJson: toInputJson(input.headers),
              rowsJson: toInputJson(input.rows),
            },
          })
        : await prisma.sizeChartTemplate.create({
            data: {
              name: input.name,
              audience: input.audience,
              headersJson: toInputJson(input.headers),
              rowsJson: toInputJson(input.rows),
            },
          });

      return {
        id: saved.id,
        name: saved.name,
        audience: saved.audience,
        headers: parseStringArray(saved.headersJson),
        rows: parseStringMatrix(saved.rowsJson),
      };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ValidationError("Nama template Size Chart sudah digunakan.");
      }
      throw error;
    }
  }

  async deleteSizeChartTemplate(id: string): Promise<void> {
    const existing = await prisma.sizeChartTemplate.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundError("Template Size Chart tidak ditemukan.");
    }
    await prisma.sizeChartTemplate.delete({ where: { id } });
  }
}

export const adminCatalogRepository: AdminCatalogRepository =
  new PrismaAdminCatalogRepository();
