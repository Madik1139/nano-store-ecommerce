import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { BannerDTO, CategoryDTO } from "@/lib/domain/types";
import { NotFoundError, ValidationError } from "@/lib/errors";
import {
  mapPrismaBannerToDTO,
  mapPrismaCategoryToDTO,
} from "@/lib/repositories/catalog-mappers";
import type { FullStoreSettings } from "@/lib/repositories/store-settings-repository";
import { storeSettingsRepository } from "@/lib/repositories/store-settings-repository";
import type {
  UpdateStoreSettingsInput,
  UpsertBankAccountInput,
  UpsertBannerInput,
  UpsertCategoryInput,
} from "@/lib/validations/admin";

export interface AdminCategoryDTO extends CategoryDTO {
  productCount: number;
}

export interface AdminBankAccountDTO {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  sortOrder: number;
  isActive: boolean;
}

export interface AdminContentRepository {
  listCategories(): Promise<AdminCategoryDTO[]>;
  upsertCategory(input: UpsertCategoryInput): Promise<AdminCategoryDTO>;
  deleteCategory(id: string): Promise<void>;
  listBanners(): Promise<BannerDTO[]>;
  upsertBanner(input: UpsertBannerInput): Promise<BannerDTO>;
  deleteBanner(id: string): Promise<void>;
  listBankAccounts(): Promise<AdminBankAccountDTO[]>;
  upsertBankAccount(input: UpsertBankAccountInput): Promise<AdminBankAccountDTO>;
  deleteBankAccount(id: string): Promise<void>;
  getSettings(): Promise<FullStoreSettings>;
  updateSettings(input: UpdateStoreSettingsInput): Promise<FullStoreSettings>;
}

function toInputJson(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

export class PrismaAdminContentRepository implements AdminContentRepository {
  async listCategories(): Promise<AdminCategoryDTO[]> {
    const rows = await prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: [{ audience: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
    });
    return rows.map((row) => ({
      ...mapPrismaCategoryToDTO(row),
      productCount: row._count.products,
    }));
  }

  async upsertCategory(input: UpsertCategoryInput): Promise<AdminCategoryDTO> {
    try {
      const saved = input.id
        ? await prisma.category.update({
            where: { id: input.id },
            data: {
              name: input.name,
              slug: input.slug,
              description: input.description,
              audience: input.audience,
              sortOrder: input.sortOrder,
              isActive: input.isActive,
            },
            include: { _count: { select: { products: true } } },
          })
        : await prisma.category.create({
            data: {
              name: input.name,
              slug: input.slug,
              description: input.description,
              audience: input.audience,
              sortOrder: input.sortOrder,
              isActive: input.isActive,
            },
            include: { _count: { select: { products: true } } },
          });

      return {
        ...mapPrismaCategoryToDTO(saved),
        productCount: saved._count.products,
      };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ValidationError("Slug kategori sudah digunakan.");
      }
      throw error;
    }
  }

  async deleteCategory(id: string): Promise<void> {
    const existing = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!existing) {
      throw new NotFoundError("Kategori tidak ditemukan.");
    }
    if (existing._count.products > 0) {
      throw new ValidationError(
        `Kategori "${existing.name}" masih digunakan oleh ${existing._count.products} produk. Pindahkan atau hapus produk terlebih dahulu.`
      );
    }
    await prisma.category.delete({ where: { id } });
  }

  async listBanners(): Promise<BannerDTO[]> {
    const rows = await prisma.banner.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
    return rows.map(mapPrismaBannerToDTO);
  }

  async upsertBanner(input: UpsertBannerInput): Promise<BannerDTO> {
    const saved = input.id
      ? await prisma.banner.update({
          where: { id: input.id },
          data: {
            eyebrow: input.eyebrow,
            title: input.title,
            subtitle: input.subtitle,
            ctaText: input.ctaText,
            ctaUrl: input.ctaUrl,
            secondaryCtaText: input.secondaryCtaText,
            secondaryCtaUrl: input.secondaryCtaUrl,
            desktopImageUrl: input.desktopImageUrl,
            mobileImageUrl: input.mobileImageUrl,
            sortOrder: input.sortOrder,
            isActive: input.isActive,
          },
        })
      : await prisma.banner.create({
          data: {
            eyebrow: input.eyebrow,
            title: input.title,
            subtitle: input.subtitle,
            ctaText: input.ctaText,
            ctaUrl: input.ctaUrl,
            secondaryCtaText: input.secondaryCtaText,
            secondaryCtaUrl: input.secondaryCtaUrl,
            desktopImageUrl: input.desktopImageUrl,
            mobileImageUrl: input.mobileImageUrl,
            sortOrder: input.sortOrder,
            isActive: input.isActive,
          },
        });
    return mapPrismaBannerToDTO(saved);
  }

  async deleteBanner(id: string): Promise<void> {
    const existing = await prisma.banner.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundError("Banner tidak ditemukan.");
    }
    await prisma.banner.delete({ where: { id } });
  }

  async listBankAccounts(): Promise<AdminBankAccountDTO[]> {
    return prisma.bankAccount.findMany({
      orderBy: [{ sortOrder: "asc" }, { bankName: "asc" }],
      select: {
        id: true,
        bankName: true,
        accountNumber: true,
        accountHolder: true,
        sortOrder: true,
        isActive: true,
      },
    });
  }

  async upsertBankAccount(input: UpsertBankAccountInput): Promise<AdminBankAccountDTO> {
    try {
      const saved = input.id
        ? await prisma.bankAccount.update({
            where: { id: input.id },
            data: {
              bankName: input.bankName,
              accountNumber: input.accountNumber.replace(/\s+/g, ""),
              accountHolder: input.accountHolder,
              sortOrder: input.sortOrder,
              isActive: input.isActive,
            },
          })
        : await prisma.bankAccount.create({
            data: {
              bankName: input.bankName,
              accountNumber: input.accountNumber.replace(/\s+/g, ""),
              accountHolder: input.accountHolder,
              sortOrder: input.sortOrder,
              isActive: input.isActive,
            },
          });

      return {
        id: saved.id,
        bankName: saved.bankName,
        accountNumber: saved.accountNumber,
        accountHolder: saved.accountHolder,
        sortOrder: saved.sortOrder,
        isActive: saved.isActive,
      };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        throw new ValidationError("Nomor rekening pada bank tersebut sudah terdaftar.");
      }
      throw error;
    }
  }

  async deleteBankAccount(id: string): Promise<void> {
    const existing = await prisma.bankAccount.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundError("Rekening bank tidak ditemukan.");
    }
    await prisma.bankAccount.delete({ where: { id } });
  }

  async getSettings(): Promise<FullStoreSettings> {
    return storeSettingsRepository.getSettings();
  }

  async updateSettings(input: UpdateStoreSettingsInput): Promise<FullStoreSettings> {
    const saved = await prisma.storeSetting.upsert({
      where: { id: "default" },
      update: {
        storeName: input.storeName,
        announcementText: input.announcementText,
        whatsappNumber: input.whatsappNumber,
        shopeeUrl: input.shopeeUrl,
        tiktokUrl: input.tiktokUrl,
        originSubdistrictId: input.originSubdistrictId,
        originLabel: input.originLabel,
        activeCouriersJson: toInputJson(input.activeCouriers),
        manualTransferEnabled: input.manualTransferEnabled,
        midtransEnabled: input.midtransEnabled,
        midtransMode: input.midtransMode,
        paymentExpiryHours: input.paymentExpiryHours,
        uniqueCodeEnabled: input.uniqueCodeEnabled,
        returnPolicyText: input.returnPolicyText,
        telegramChatId: input.telegramChatId,
        notificationEmail: input.notificationEmail,
      },
      create: {
        id: "default",
        storeName: input.storeName,
        announcementText: input.announcementText,
        whatsappNumber: input.whatsappNumber,
        shopeeUrl: input.shopeeUrl,
        tiktokUrl: input.tiktokUrl,
        originSubdistrictId: input.originSubdistrictId,
        originLabel: input.originLabel,
        activeCouriersJson: toInputJson(input.activeCouriers),
        manualTransferEnabled: input.manualTransferEnabled,
        midtransEnabled: input.midtransEnabled,
        midtransMode: input.midtransMode,
        paymentExpiryHours: input.paymentExpiryHours,
        uniqueCodeEnabled: input.uniqueCodeEnabled,
        returnPolicyText: input.returnPolicyText,
        telegramChatId: input.telegramChatId,
        notificationEmail: input.notificationEmail,
      },
    });

    return {
      storeName: saved.storeName,
      announcementText: saved.announcementText,
      whatsappNumber: saved.whatsappNumber,
      shopeeUrl: saved.shopeeUrl,
      tiktokUrl: saved.tiktokUrl,
      originSubdistrictId: saved.originSubdistrictId,
      originLabel: saved.originLabel,
      activeCouriers: input.activeCouriers,
      manualTransferEnabled: saved.manualTransferEnabled,
      midtransEnabled: saved.midtransEnabled,
      midtransMode: saved.midtransMode === "PRODUCTION" ? "PRODUCTION" : "SANDBOX",
      paymentExpiryHours: saved.paymentExpiryHours,
      uniqueCodeEnabled: saved.uniqueCodeEnabled,
      returnPolicyText: saved.returnPolicyText,
      telegramChatId: saved.telegramChatId,
      notificationEmail: saved.notificationEmail,
    };
  }
}

export const adminContentRepository: AdminContentRepository =
  new PrismaAdminContentRepository();
