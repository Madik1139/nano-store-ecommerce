import { normalizeIndonesianPhone } from "@/lib/domain/phone";
import type { BannerDTO } from "@/lib/domain/types";
import {
  adminContentRepository,
  type AdminBankAccountDTO,
  type AdminCategoryDTO,
  type AdminContentRepository,
} from "@/lib/repositories/admin-content-repository";
import type { FullStoreSettings } from "@/lib/repositories/store-settings-repository";
import type {
  UpdateStoreSettingsInput,
  UpsertBankAccountInput,
  UpsertBannerInput,
  UpsertCategoryInput,
} from "@/lib/validations/admin";

export interface AdminSettingsPageDTO {
  settings: FullStoreSettings;
  bankAccounts: AdminBankAccountDTO[];
}

export function createAdminContentService(repo: AdminContentRepository) {
  return {
    async listCategories(): Promise<AdminCategoryDTO[]> {
      return repo.listCategories();
    },

    async upsertCategory(input: UpsertCategoryInput): Promise<AdminCategoryDTO> {
      return repo.upsertCategory(input);
    },

    async deleteCategory(id: string): Promise<void> {
      return repo.deleteCategory(id);
    },

    async listBanners(): Promise<BannerDTO[]> {
      return repo.listBanners();
    },

    async upsertBanner(input: UpsertBannerInput): Promise<BannerDTO> {
      return repo.upsertBanner(input);
    },

    async deleteBanner(id: string): Promise<void> {
      return repo.deleteBanner(id);
    },

    async getSettingsPageData(): Promise<AdminSettingsPageDTO> {
      const [settings, bankAccounts] = await Promise.all([
        repo.getSettings(),
        repo.listBankAccounts(),
      ]);
      return { settings, bankAccounts };
    },

    async upsertBankAccount(input: UpsertBankAccountInput): Promise<AdminBankAccountDTO> {
      return repo.upsertBankAccount(input);
    },

    async deleteBankAccount(id: string): Promise<void> {
      return repo.deleteBankAccount(id);
    },

    async updateSettings(input: UpdateStoreSettingsInput): Promise<FullStoreSettings> {
      return repo.updateSettings({
        ...input,
        whatsappNumber: normalizeIndonesianPhone(input.whatsappNumber),
        activeCouriers: [...new Set(input.activeCouriers.map((c) => c.trim().toLowerCase()))],
      });
    },
  };
}

export const adminContentService = createAdminContentService(adminContentRepository);
