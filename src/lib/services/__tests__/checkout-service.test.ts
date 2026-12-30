import { describe, expect, it, vi } from "vitest";
import { ManualTransferAdapter } from "@/lib/adapters/payment/manual";
import { InsufficientStockError, ValidationError } from "@/lib/errors";
import type { AddressRepository } from "@/lib/repositories/address-repository";
import type {
  AuthoritativeVariantRecord,
  CreateOrderAtomicInput,
  OrderDetailRecord,
  OrderRepository,
} from "@/lib/repositories/order-repository";
import type { StoreSettingsRepository } from "@/lib/repositories/store-settings-repository";
import { createCheckoutService } from "@/lib/services/checkout-service";

const VARIANT_FIXTURE: AuthoritativeVariantRecord = {
  id: "var-1",
  productId: "prod-1",
  productName: "Dress Aira Floral",
  productSlug: "dress-aira-floral",
  basePrice: 145000,
  weightGram: 260,
  colorName: "Sky Blue",
  sizeLabel: "M",
  ageLabel: "7–8 Thn",
  priceOverride: null,
  stock: 5,
  isActive: true,
  productIsActive: true,
  imageUrl: "https://res.cloudinary.com/demo/dress.jpg",
};

function makeDeps() {
  const orderRepo: OrderRepository = {
    findAuthoritativeVariants: vi.fn(async () => [VARIANT_FIXTURE]),
    getActivePendingUniqueCodes: vi.fn(async () => new Set<number>([101])),
    createOrderAtomic: vi.fn(
      async (input: CreateOrderAtomicInput): Promise<OrderDetailRecord> => ({
      id: "ord-1",
      orderNumber: "NS-20261230-001",
      userId: input.userId,
      status: "PENDING_PAYMENT",
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerEmail: input.customerEmail,
      shippingAddress: input.shippingAddress,
      destinationSubdistrictId: input.destinationSubdistrictId,
      destinationLabel: input.destinationLabel,
      courierCode: input.courierCode,
      courierService: input.courierService,
      shippingCost: input.shippingCost,
      subtotal: input.subtotal,
      uniqueCode: input.uniqueCode,
      totalAmount: input.totalAmount,
      trackingNumber: null,
      notes: input.notes,
      expiresAt: input.expiresAt.toISOString(),
      createdAt: "2026-12-30T10:00:00.000Z",
      items: input.items.map((item, idx) => ({ id: `oi-${idx}`, ...item })),
      payment: {
        id: "pay-1",
        provider: input.paymentProvider,
        channel: null,
        amount: input.totalAmount,
        status: "PENDING",
        bankAccounts: input.bankAccountSnapshot,
        proofImageUrl: null,
        rejectionReason: null,
        snapToken: null,
        paidAt: null,
      },
    })),
    updatePaymentSnapToken: vi.fn(async () => {}),
    findOrderDetailByNumber: vi.fn(async () => null),
    submitPaymentProof: vi.fn(),
    markMidtransPaidIdempotent: vi.fn(),
    saveRawWebhookPayload: vi.fn(),
    linkGuestOrdersByEmail: vi.fn(async () => 0),
    listOrdersForCustomer: vi.fn(async () => []),
    listAdminOrders: vi.fn(async () => []),
  };

  const storeSettingsRepo: StoreSettingsRepository = {
    getSettings: vi.fn(async () => ({
      storeName: "NANO STORE",
      announcementText: "Promo",
      whatsappNumber: "081299998888",
      shopeeUrl: "https://shopee.co.id/storenano",
      tiktokUrl: "https://tiktok.com/@nanostore",
      originSubdistrictId: "501",
      originLabel: "Tambun, Bekasi",
      activeCouriers: ["jne", "jnt"],
      manualTransferEnabled: true,
      midtransEnabled: false,
      midtransMode: "SANDBOX" as const,
      paymentExpiryHours: 6,
      uniqueCodeEnabled: true,
      returnPolicyText: "Retur 2x24 jam",
      telegramChatId: null,
      notificationEmail: null,
    })),
    getActiveBankAccounts: vi.fn(async () => [
      { bankName: "BCA", accountNumber: "1234567890", accountHolder: "NANO STORE" },
    ]),
  };

  const addressRepo: AddressRepository = {
    listByUserId: vi.fn(async () => []),
    saveForUser: vi.fn(),
    deleteForUser: vi.fn(async () => true),
    setDefaultForUser: vi.fn(async () => true),
  };

  const expireStaleOrders = vi.fn(async () => ({
    expiredCount: 0,
    expiredOrderIds: [],
  }));
  const restoreOrderStockAtomic = vi.fn(async () => true);
  const notifyAdmin = vi.fn(async () => ({ emailSent: false, telegramSent: false }));

  const getShippingRates = vi.fn(async () => ({
    originLabel: "Tambun, Bekasi",
    destinationSubdistrictId: "622",
    weightGram: 520,
    cached: true,
    rates: [
      {
        courierCode: "jne",
        courierName: "JNE",
        service: "REG",
        description: "Reguler",
        cost: 12000,
        etd: "1-2 hari",
      },
    ],
  }));

  return {
    orderRepo,
    storeSettingsRepo,
    addressRepo,
    getShippingRates,
    expireStaleOrders,
    restoreOrderStockAtomic,
    getPaymentProvider: () => new ManualTransferAdapter(),
    notifyAdmin,
    now: () => new Date("2026-12-30T10:00:00Z"),
    randomFn: () => 0,
  };
}

describe("checkoutService.createOrder", () => {
  it("runs lazy expiry, recalculates authoritative totals, generates unique code, and notifies admin", async () => {
    const deps = makeDeps();
    const service = createCheckoutService(deps);

    const result = await service.createOrder(
      {
        items: [{ variantId: "var-1", quantity: 2 }],
        customerName: "Ibu Rina",
        customerPhone: "0812-3456-7890",
        customerEmail: "rina@example.com",
        shippingAddress: "Jl. Melati No. 10, Tambun Selatan",
        destinationSubdistrictId: "622",
        destinationLabel: "Tambun Selatan, Bekasi",
        postalCode: "17510",
        courierCode: "jne",
        courierService: "REG",
        paymentMethod: "MANUAL",
        notes: "Bungkus rapi",
        confirmNoCancel: true,
      },
      null
    );

    expect(deps.expireStaleOrders).toHaveBeenCalledWith({ variantIds: ["var-1"] });
    expect(deps.getShippingRates).toHaveBeenCalledWith({
      destinationSubdistrictId: "622",
      weightGram: 520,
    });
    // 2 * 145000 = 290000 subtotal + 12000 shipping + 102 uniqueCode (101 was used) = 302102
    expect(result.subtotal).toBe(290000);
    expect(result.shippingCost).toBe(12000);
    expect(result.uniqueCode).toBe(102);
    expect(result.totalAmount).toBe(302102);
    expect(deps.notifyAdmin).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "ORDER_CREATED",
        orderNumber: "NS-20261230-001",
      })
    );
  });

  it("rejects checkout when requested quantity exceeds live stock", async () => {
    const deps = makeDeps();
    const service = createCheckoutService(deps);

    await expect(
      service.createOrder(
        {
          items: [{ variantId: "var-1", quantity: 10 }],
          customerName: "Ibu Rina",
          customerPhone: "081234567890",
          customerEmail: "",
          shippingAddress: "Jl. Melati No. 10, Tambun Selatan",
          destinationSubdistrictId: "622",
          destinationLabel: "Tambun Selatan, Bekasi",
          courierCode: "jne",
          courierService: "REG",
          paymentMethod: "MANUAL",
          confirmNoCancel: true,
        },
        null
      )
    ).rejects.toThrow(InsufficientStockError);

    expect(deps.orderRepo.createOrderAtomic).not.toHaveBeenCalled();
  });

  it("rejects invalid courier service not returned by server shipping rates", async () => {
    const deps = makeDeps();
    const service = createCheckoutService(deps);

    await expect(
      service.createOrder(
        {
          items: [{ variantId: "var-1", quantity: 1 }],
          customerName: "Ibu Rina",
          customerPhone: "081234567890",
          customerEmail: "",
          shippingAddress: "Jl. Melati No. 10, Tambun Selatan",
          destinationSubdistrictId: "622",
          destinationLabel: "Tambun Selatan, Bekasi",
          courierCode: "fake-courier",
          courierService: "FREE",
          paymentMethod: "MANUAL",
          confirmNoCancel: true,
        },
        null
      )
    ).rejects.toThrow(ValidationError);
  });
});
