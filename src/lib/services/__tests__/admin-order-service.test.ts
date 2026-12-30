import { describe, expect, it, vi } from "vitest";
import { InvalidOrderTransitionError, ValidationError } from "@/lib/errors";
import type {
  AdminOrderDetailDTO,
  AdminOrderRepository,
} from "@/lib/repositories/admin-order-repository";
import type { OrderRepository } from "@/lib/repositories/order-repository";
import type { StoreSettingsRepository } from "@/lib/repositories/store-settings-repository";
import { createAdminOrderService } from "@/lib/services/admin-order-service";

function makeOrder(overrides: Partial<AdminOrderDetailDTO> = {}): AdminOrderDetailDTO {
  return {
    id: "ord-1",
    orderNumber: "NS-20261230-001",
    status: "WAITING_VERIFICATION",
    customerName: "Siti Rahma",
    customerPhone: "6285232005698",
    customerEmail: "siti@example.com",
    shippingAddress: "Jl. Melati No. 10",
    destinationLabel: "Tambun Selatan, Bekasi",
    courierCode: "jne",
    courierService: "REG",
    shippingCost: 12000,
    subtotal: 149000,
    uniqueCode: 123,
    totalAmount: 161123,
    trackingNumber: null,
    notes: null,
    expiresAt: "2026-12-30T16:00:00.000Z",
    stockRestoredAt: null,
    createdAt: "2026-12-30T10:00:00.000Z",
    items: [],
    payment: {
      id: "pay-1",
      provider: "MANUAL",
      channel: null,
      amount: 161123,
      status: "WAITING_VERIFICATION",
      bankAccounts: [],
      proofImageUrl: "https://res.cloudinary.com/demo/proof.jpg",
      rejectionReason: null,
      verifiedByUserId: null,
      paidAt: null,
    },
    ...overrides,
  };
}

function makeDeps(order: AdminOrderDetailDTO) {
  let state = order;
  const adminOrderRepo: AdminOrderRepository = {
    getDashboardSnapshot: vi.fn(),
    listOrdersDetailed: vi.fn(async () => ({
      orders: [state],
      statusCounts: {
        PENDING_PAYMENT: 0,
        WAITING_VERIFICATION: 1,
        PROCESSING: 0,
        SHIPPED: 0,
        COMPLETED: 0,
        CANCELLED: 0,
        EXPIRED: 0,
      },
      totalFilteredCount: 1,
      page: 1,
      pageSize: 25,
      totalPages: 1,
    })),
    findOrderById: vi.fn(async () => state),
    findOrderByNumber: vi.fn(async () => state),
    approvePaymentAtomic: vi.fn(async () => {
      state = { ...state, status: "PROCESSING" };
      return true;
    }),
    rejectPaymentAtomic: vi.fn(async ({ rejectionReason }) => {
      state = {
        ...state,
        status: "PENDING_PAYMENT",
        payment: state.payment ? { ...state.payment, status: "REJECTED", rejectionReason } : null,
      };
      return true;
    }),
    markShippedAtomic: vi.fn(async ({ trackingNumber }) => {
      state = { ...state, status: "SHIPPED", trackingNumber };
      return true;
    }),
    markCompletedAtomic: vi.fn(async () => {
      state = { ...state, status: "COMPLETED" };
      return true;
    }),
    cancelOrderAndRestoreStockAtomic: vi.fn(async () => {
      state = { ...state, status: "CANCELLED", stockRestoredAt: "2026-12-30T11:00:00.000Z" };
      return true;
    }),
  };

  const service = createAdminOrderService({
    orderRepo: { listAdminOrders: vi.fn(async () => []) } as unknown as OrderRepository,
    adminOrderRepo,
    storeSettingsRepo: {
      getSettings: vi.fn(async () => ({
        storeName: "NANO STORE",
        originLabel: "Tambun Selatan",
        whatsappNumber: "6285232005698",
      })),
    } as unknown as StoreSettingsRepository,
    expireStaleOrders: vi.fn(async () => ({ expiredCount: 0, expiredOrderIds: [] })),
    now: () => new Date("2026-12-30T11:00:00.000Z"),
  });

  return { service, adminOrderRepo };
}

describe("adminOrderService", () => {
  it("approves waiting verification payment atomically", async () => {
    const { service, adminOrderRepo } = makeDeps(makeOrder());
    const result = await service.approvePayment("ord-1", "admin-1");
    expect(adminOrderRepo.approvePaymentAtomic).toHaveBeenCalledWith({
      orderId: "ord-1",
      adminUserId: "admin-1",
      now: expect.any(Date),
    });
    expect(result.status).toBe("PROCESSING");
  });

  it("rejects payment only with reason >= 5 chars", async () => {
    const { service } = makeDeps(makeOrder());
    await expect(service.rejectPayment("ord-1", "admin-1", "abc")).rejects.toBeInstanceOf(
      ValidationError
    );

    const rejected = await service.rejectPayment(
      "ord-1",
      "admin-1",
      "Nominal transfer tidak sesuai"
    );
    expect(rejected.status).toBe("PENDING_PAYMENT");
    expect(rejected.payment?.rejectionReason).toBe("Nominal transfer tidak sesuai");
  });

  it("blocks illegal transitions like shipping before payment approval", async () => {
    const { service } = makeDeps(makeOrder({ status: "PENDING_PAYMENT" }));
    await expect(service.shipOrder("ord-1", "JNE123456")).rejects.toBeInstanceOf(
      InvalidOrderTransitionError
    );
  });

  it("cancels PROCESSING order and triggers atomic stock restoration", async () => {
    const { service, adminOrderRepo } = makeDeps(makeOrder({ status: "PROCESSING" }));
    const cancelled = await service.cancelOrder("ord-1");
    expect(adminOrderRepo.cancelOrderAndRestoreStockAtomic).toHaveBeenCalledTimes(1);
    expect(cancelled.status).toBe("CANCELLED");
    expect(cancelled.stockRestoredAt).not.toBeNull();
  });

  it("prevents cancelling an already SHIPPED order", async () => {
    const { service } = makeDeps(makeOrder({ status: "SHIPPED" }));
    await expect(service.cancelOrder("ord-1")).rejects.toBeInstanceOf(
      InvalidOrderTransitionError
    );
  });
});
