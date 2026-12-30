import { describe, expect, it, vi } from "vitest";
import type { ParsedPaymentWebhookEvent } from "@/lib/adapters/payment/types";
import { NotFoundError, OrderExpiredError, ValidationError } from "@/lib/errors";
import type {
  OrderDetailRecord,
  OrderRepository,
} from "@/lib/repositories/order-repository";
import type { StoreSettingsRepository } from "@/lib/repositories/store-settings-repository";
import {
  createOrderService,
  TRACK_ORDER_NOT_FOUND_MESSAGE,
} from "@/lib/services/order-service";

function makeOrder(overrides: Partial<OrderDetailRecord> = {}): OrderDetailRecord {
  return {
    id: "ord-1",
    orderNumber: "NS-20261230-001",
    userId: null,
    status: "PENDING_PAYMENT",
    customerName: "Ibu Rina",
    customerPhone: "6281234567890",
    customerEmail: "rina@example.com",
    shippingAddress: "Jl. Melati No. 10",
    destinationSubdistrictId: "622",
    destinationLabel: "Tambun Selatan, Bekasi",
    courierCode: "jne",
    courierService: "REG",
    shippingCost: 12000,
    subtotal: 145000,
    uniqueCode: 234,
    totalAmount: 157234,
    trackingNumber: null,
    notes: null,
    expiresAt: "2026-12-30T16:00:00.000Z",
    createdAt: "2026-12-30T10:00:00.000Z",
    items: [
      {
        id: "oi-1",
        variantId: "var-1",
        productNameSnapshot: "Dress Aira",
        variantLabelSnapshot: "Sky Blue · M (7–8 Thn)",
        priceSnapshot: 145000,
        weightGramSnapshot: 250,
        quantity: 1,
        imageUrlSnapshot: "https://res.cloudinary.com/demo/dress.jpg",
      },
    ],
    payment: {
      id: "pay-1",
      provider: "MANUAL",
      channel: null,
      amount: 157234,
      status: "PENDING",
      bankAccounts: [
        { bankName: "BCA", accountNumber: "1234567890", accountHolder: "NANO STORE" },
      ],
      proofImageUrl: null,
      rejectionReason: null,
      snapToken: null,
      paidAt: null,
    },
    ...overrides,
  };
}

function makeDeps(order: OrderDetailRecord | null = makeOrder()) {
  const orderRepo: OrderRepository = {
    findAuthoritativeVariants: vi.fn(async () => []),
    getActivePendingUniqueCodes: vi.fn(async () => new Set<number>()),
    createOrderAtomic: vi.fn(),
    updatePaymentSnapToken: vi.fn(),
    findOrderDetailByNumber: vi.fn(async () => order),
    submitPaymentProof: vi.fn(async (_id, url) =>
      makeOrder({
        status: "WAITING_VERIFICATION",
        payment: {
          ...makeOrder().payment!,
          status: "WAITING_VERIFICATION",
          proofImageUrl: url,
        },
      })
    ),
    markMidtransPaidIdempotent: vi.fn(async () => ({
      updated: true,
      currentStatus: "PROCESSING" as const,
    })),
    saveRawWebhookPayload: vi.fn(async () => {}),
    linkGuestOrdersByEmail: vi.fn(async () => 0),
    listOrdersForCustomer: vi.fn(async () => []),
    listAdminOrders: vi.fn(async () => []),
  };

  const storeSettingsRepo: StoreSettingsRepository = {
    getSettings: vi.fn(async () => ({
      storeName: "NANO STORE",
      announcementText: "",
      whatsappNumber: "081299998888",
      shopeeUrl: "https://shopee.co.id/storenano",
      tiktokUrl: "https://tiktok.com/@nanostore",
      originSubdistrictId: "501",
      originLabel: "Tambun",
      activeCouriers: ["jne"],
      manualTransferEnabled: true,
      midtransEnabled: false,
      midtransMode: "SANDBOX" as const,
      paymentExpiryHours: 6,
      uniqueCodeEnabled: true,
      returnPolicyText: "Retur",
      telegramChatId: null,
      notificationEmail: null,
    })),
    getActiveBankAccounts: vi.fn(async () => []),
  };

  return {
    orderRepo,
    storeSettingsRepo,
    expireStaleOrders: vi.fn(async () => ({ expiredCount: 0, expiredOrderIds: [] })),
    restoreOrderStockAtomic: vi.fn(async () => true),
    midtransProvider: {
      parseAndVerifyWebhook: vi.fn(
        async (): Promise<ParsedPaymentWebhookEvent> => ({
          orderNumber: "NS-20261230-001",
          transactionStatus: "settlement",
          grossAmount: "157234.00",
          action: "MARK_PAID",
          rawPayload: { order_id: "NS-20261230-001" },
        })
      ),
    },
    notifyAdmin: vi.fn(async () => ({ emailSent: false, telegramSent: false })),
    trustedStorageConfig: { cloudinaryCloudName: "demo" },
  };
}

describe("orderService", () => {
  it("runs lazy expiry when loading /pesanan/[code] and generates WhatsApp confirm URL", async () => {
    const deps = makeDeps();
    const service = createOrderService(deps);

    const detail = await service.getOrderPaymentDetail("ns-20261230-001");
    expect(deps.expireStaleOrders).toHaveBeenCalledWith({
      orderNumber: "NS-20261230-001",
    });
    expect(detail?.orderNumber).toBe("NS-20261230-001");
    expect(detail?.whatsappConfirmUrl).toContain("https://wa.me/6281299998888");
    // Public order view masks sensitive customer PII
    expect(detail?.customerPhone).toBe("6281******890");
    expect(detail?.customerEmail).toBeNull();
    expect(detail?.shippingAddress).toContain("***");
  });

  it("prevents order enumeration on /lacak with identical error message on missing order or mismatched phone", async () => {
    const depsMissing = makeDeps(null);
    const serviceMissing = createOrderService(depsMissing);

    const depsWrongPhone = makeDeps(makeOrder({ customerPhone: "6281234567890" }));
    const serviceWrongPhone = createOrderService(depsWrongPhone);

    await expect(
      serviceMissing.trackOrder({
        orderNumber: "NS-20261230-999",
        customerPhone: "081234567890",
      })
    ).rejects.toThrow(new NotFoundError(TRACK_ORDER_NOT_FOUND_MESSAGE));

    await expect(
      serviceWrongPhone.trackOrder({
        orderNumber: "NS-20261230-001",
        customerPhone: "089999999999",
      })
    ).rejects.toThrow(new NotFoundError(TRACK_ORDER_NOT_FOUND_MESSAGE));

    // Matches when phone is written in 08... format vs stored 628...
    const found = await serviceWrongPhone.trackOrder({
      orderNumber: "ns-20261230-001",
      customerPhone: "0812-3456-7890",
    });
    expect(found.orderNumber).toBe("NS-20261230-001");
  });

  it("rejects payment proof upload when order has expired and notifies admin on valid upload", async () => {
    const expiredDeps = makeDeps(makeOrder({ status: "EXPIRED" }));
    const expiredService = createOrderService(expiredDeps);

    await expect(
      expiredService.submitPaymentProof({
        orderNumber: "NS-20261230-001",
        proofImageUrl: "https://res.cloudinary.com/demo/proof.jpg",
      })
    ).rejects.toThrow(OrderExpiredError);

    const activeDeps = makeDeps(makeOrder({ status: "PENDING_PAYMENT" }));
    const activeService = createOrderService(activeDeps);
    const updated = await activeService.submitPaymentProof({
      orderNumber: "NS-20261230-001",
      proofImageUrl: "https://res.cloudinary.com/demo/proof.jpg",
    });

    expect(updated.status).toBe("WAITING_VERIFICATION");
    expect(activeDeps.notifyAdmin).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "PAYMENT_PROOF_UPLOADED",
        customerPhone: "6281234567890",
      })
    );
    expect(updated.customerPhone).toBe("6281******890");

    // Reject untrusted external proof image URLs (HIGH-02)
    await expect(
      activeService.submitPaymentProof({
        orderNumber: "NS-20261230-001",
        proofImageUrl: "https://evil.example.com/tracker.png",
      })
    ).rejects.toThrow(ValidationError);
  });

  it("rejects Midtrans MARK_PAID webhook when gross_amount does not match order.totalAmount", async () => {
    const deps = makeDeps();
    deps.midtransProvider.parseAndVerifyWebhook.mockResolvedValueOnce({
      orderNumber: "NS-20261230-001",
      transactionStatus: "settlement",
      grossAmount: "1000.00",
      action: "MARK_PAID",
      rawPayload: { order_id: "NS-20261230-001", gross_amount: "1000.00" },
    });

    const service = createOrderService(deps);
    await expect(service.handleMidtransWebhook("{}")).rejects.toThrow(ValidationError);
    expect(deps.orderRepo.saveRawWebhookPayload).toHaveBeenCalledTimes(1);
    expect(deps.orderRepo.markMidtransPaidIdempotent).not.toHaveBeenCalled();
  });

  it("handles Midtrans settlement & expire webhooks idempotently", async () => {
    const deps = makeDeps();
    const service = createOrderService(deps);

    const paidResult = await service.handleMidtransWebhook("{}");
    expect(paidResult).toEqual({
      orderNumber: "NS-20261230-001",
      action: "MARKED_PAID",
    });

    deps.midtransProvider.parseAndVerifyWebhook.mockResolvedValueOnce({
      orderNumber: "NS-20261230-001",
      transactionStatus: "expire",
      grossAmount: "157234.00",
      action: "EXPIRE_AND_RESTORE",
      rawPayload: { order_id: "NS-20261230-001", transaction_status: "expire" },
    });

    const expiredResult = await service.handleMidtransWebhook("{}");
    expect(expiredResult).toEqual({
      orderNumber: "NS-20261230-001",
      action: "EXPIRED_AND_RESTORED",
    });
    expect(deps.restoreOrderStockAtomic).toHaveBeenCalledWith("ord-1", "EXPIRED");
  });
});
