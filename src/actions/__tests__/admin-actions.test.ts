import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError } from "@/lib/errors";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  revalidatePath: vi.fn(),
  approvePayment: vi.fn(),
  updateVariantStock: vi.fn(),
  updateSettings: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
}));

vi.mock("@/lib/auth", () => ({
  requireAdmin: mocks.requireAdmin,
}));

vi.mock("@/lib/services/admin-order-service", () => ({
  adminOrderService: {
    approvePayment: mocks.approvePayment,
    rejectPayment: vi.fn(),
    shipOrder: vi.fn(),
    completeOrder: vi.fn(),
    cancelOrder: vi.fn(),
  },
}));

vi.mock("@/lib/services/admin-product-service", () => ({
  adminProductService: {
    updateVariantStock: mocks.updateVariantStock,
    upsertProduct: vi.fn(),
    setProductActive: vi.fn(),
    deleteProduct: vi.fn(),
    upsertSizeChartTemplate: vi.fn(),
    deleteSizeChartTemplate: vi.fn(),
  },
}));

vi.mock("@/lib/services/admin-content-service", () => ({
  adminContentService: {
    upsertCategory: vi.fn(),
    deleteCategory: vi.fn(),
    upsertBanner: vi.fn(),
    deleteBanner: vi.fn(),
    upsertBankAccount: vi.fn(),
    deleteBankAccount: vi.fn(),
    updateSettings: mocks.updateSettings,
  },
}));

import { approvePaymentAction } from "@/actions/admin-order-actions";
import { updateVariantStockAction } from "@/actions/admin-inventory-actions";
import { updateStoreSettingsAction } from "@/actions/admin-content-actions";

describe("admin Server Actions authorization & validation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requireAdmin.mockResolvedValue({
      id: "admin-1",
      name: "Admin",
      email: "admin@nanostore.id",
      role: "ADMIN",
    });
  });

  it("blocks non-admin callers via requireAdmin()", async () => {
    mocks.requireAdmin.mockRejectedValueOnce(new ForbiddenError("Hanya admin."));
    const res = await approvePaymentAction({ orderId: "ord-1" });
    expect(res).toEqual({ ok: false, error: "Hanya admin." });
    expect(mocks.approvePayment).not.toHaveBeenCalled();
  });

  it("approves payment and revalidates order/admin paths", async () => {
    mocks.approvePayment.mockResolvedValueOnce({
      id: "ord-1",
      orderNumber: "NS-20261230-001",
    });
    const res = await approvePaymentAction({ orderId: "ord-1" });
    expect(res.ok).toBe(true);
    expect(mocks.approvePayment).toHaveBeenCalledWith("ord-1", "admin-1");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/admin/pesanan");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/pesanan/NS-20261230-001");
  });

  it("rejects negative stock before hitting service", async () => {
    const res = await updateVariantStockAction({ variantId: "var-1", stock: -5 });
    expect(res.ok).toBe(false);
    expect(mocks.updateVariantStock).not.toHaveBeenCalled();
  });

  it("normalizes WhatsApp and persists settings when authorized", async () => {
    mocks.updateSettings.mockResolvedValueOnce({
      whatsappNumber: "6285232005698",
    });
    const res = await updateStoreSettingsAction({
      storeName: "NANO STORE",
      announcementText: "Cek pesanan sebelum order.",
      whatsappNumber: "085232005698",
      shopeeUrl: "https://shopee.co.id/storenano",
      tiktokUrl: "https://www.tiktok.com/@nanostore.official",
      originSubdistrictId: "bekasi-tambun",
      originLabel: "Tambun Selatan",
      activeCouriers: ["jne"],
      manualTransferEnabled: true,
      midtransEnabled: false,
      midtransMode: "SANDBOX",
      paymentExpiryHours: 6,
      uniqueCodeEnabled: true,
      returnPolicyText: "Tukar size maksimal 2x24 jam.",
      telegramChatId: null,
      notificationEmail: null,
    });
    expect(res.ok).toBe(true);
    expect(mocks.updateSettings).toHaveBeenCalledWith(
      expect.objectContaining({ whatsappNumber: "6285232005698" })
    );
  });
});
