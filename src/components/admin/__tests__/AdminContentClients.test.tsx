import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MOCK_BANNERS, MOCK_CATEGORIES } from "@/lib/repositories/mock-data";

const updateStoreSettingsAction = vi.hoisted(() =>
  vi.fn(async (input) => ({ ok: true, data: input }))
);

vi.mock("@/actions/admin-content-actions", () => ({
  upsertCategoryAction: vi.fn(),
  deleteCategoryAction: vi.fn(),
  upsertBannerAction: vi.fn(),
  deleteBannerAction: vi.fn(),
  upsertBankAccountAction: vi.fn(),
  deleteBankAccountAction: vi.fn(),
  updateStoreSettingsAction,
}));

import { BannerManagerClient } from "@/components/admin/BannerManagerClient";
import { CategoryManagerClient } from "@/components/admin/CategoryManagerClient";
import { StoreSettingsClient } from "@/components/admin/StoreSettingsClient";

describe("Admin content & settings clients", () => {
  it("renders categories list with product counts", () => {
    render(
      <CategoryManagerClient
        initialCategories={MOCK_CATEGORIES.map((c) => ({ ...c, productCount: 2 }))}
      />
    );
    expect(screen.getByText("Dress")).toBeInTheDocument();
    expect(screen.getByText("Manajemen Kategori")).toBeInTheDocument();
  });

  it("renders hero banners list", () => {
    render(<BannerManagerClient initialBanners={MOCK_BANNERS} />);
    expect(screen.getByText(MOCK_BANNERS[0]!.title)).toBeInTheDocument();
  });

  it("submits updated official WhatsApp number in StoreSettingsClient", async () => {
    const user = userEvent.setup();
    render(
      <StoreSettingsClient
        initialSettings={{
          storeName: "NANO STORE",
          announcementText: "Cek pesanan sebelum order.",
          whatsappNumber: "6285232005698",
          shopeeUrl: "https://shopee.co.id/storenano",
          tiktokUrl: "https://www.tiktok.com/@nanostore.official",
          originSubdistrictId: "bekasi-tambun",
          originLabel: "Tambun Selatan",
          activeCouriers: ["jne", "jnt"],
          manualTransferEnabled: true,
          midtransEnabled: false,
          midtransMode: "SANDBOX",
          paymentExpiryHours: 6,
          uniqueCodeEnabled: true,
          returnPolicyText: "Tukar size maksimal 2x24 jam dengan video unboxing.",
          telegramChatId: null,
          notificationEmail: null,
        }}
        initialBankAccounts={[
          {
            id: "bank-1",
            bankName: "BCA",
            accountNumber: "1234567890",
            accountHolder: "NANO STORE",
            sortOrder: 1,
            isActive: true,
          },
        ]}
      />
    );

    const waInput = screen.getByLabelText("Nomor WhatsApp Resmi Admin");
    await user.clear(waInput);
    await user.type(waInput, "085232005698");
    await user.click(screen.getByRole("button", { name: /Simpan Pengaturan Toko/i }));

    expect(updateStoreSettingsAction).toHaveBeenCalledWith(
      expect.objectContaining({ whatsappNumber: "085232005698" })
    );
    expect(await screen.findByRole("status")).toHaveTextContent("berhasil disimpan");
  });
});
