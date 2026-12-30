import { describe, expect, it, vi } from "vitest";
import type { AdminContentRepository } from "@/lib/repositories/admin-content-repository";
import { createAdminContentService } from "@/lib/services/admin-content-service";

describe("adminContentService", () => {
  it("normalizes WhatsApp number and deduplicates active couriers on settings update", async () => {
    const updateSettings = vi.fn(async (input) => ({
      ...input,
    }));

    const repo = {
      listCategories: vi.fn(async () => []),
      upsertCategory: vi.fn(),
      deleteCategory: vi.fn(),
      listBanners: vi.fn(async () => []),
      upsertBanner: vi.fn(),
      deleteBanner: vi.fn(),
      listBankAccounts: vi.fn(async () => []),
      upsertBankAccount: vi.fn(),
      deleteBankAccount: vi.fn(),
      getSettings: vi.fn(),
      updateSettings,
    } satisfies AdminContentRepository;

    const service = createAdminContentService(repo);
    const saved = await service.updateSettings({
      storeName: "NANO STORE",
      announcementText: "Cek pesanan sebelum order.",
      whatsappNumber: "0852-3200-5698",
      shopeeUrl: "https://shopee.co.id/storenano",
      tiktokUrl: "https://www.tiktok.com/@nanostore.official",
      originSubdistrictId: "bekasi-tambun",
      originLabel: "Tambun Selatan",
      activeCouriers: ["JNE", "jne", "jnt"],
      manualTransferEnabled: true,
      midtransEnabled: false,
      midtransMode: "SANDBOX",
      paymentExpiryHours: 6,
      uniqueCodeEnabled: true,
      returnPolicyText: "Tukar size maks 2x24 jam.",
      telegramChatId: null,
      notificationEmail: null,
    });

    expect(saved.whatsappNumber).toBe("6285232005698");
    expect(saved.activeCouriers).toEqual(["jne", "jnt"]);
  });
});
