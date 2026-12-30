import { describe, expect, it, vi } from "vitest";
import {
  createOrderExpiryService,
  type OrderExpiryStore,
} from "@/lib/orders/expire";

describe("createOrderExpiryService", () => {
  it("expires stale pending orders and counts only idempotently restored ones", async () => {
    const restoredSet = new Set<string>();
    const store: OrderExpiryStore = {
      findExpiredPendingOrderIds: vi.fn().mockResolvedValue(["ord-1", "ord-2"]),
      restoreOrderStockAtomic: vi.fn().mockImplementation(async (orderId: string) => {
        if (restoredSet.has(orderId)) return false;
        restoredSet.add(orderId);
        return true;
      }),
    };

    const service = createOrderExpiryService(store);
    const now = new Date("2026-12-30T10:00:00Z");

    const firstPass = await service.expireStaleOrders({
      variantIds: ["var-1"],
      now,
    });
    expect(firstPass).toEqual({
      expiredCount: 2,
      expiredOrderIds: ["ord-1", "ord-2"],
    });
    expect(store.findExpiredPendingOrderIds).toHaveBeenCalledWith(
      expect.objectContaining({ variantIds: ["var-1"], now })
    );

    // Second pass against same IDs must be idempotent (0 double-restorations)
    const secondPass = await service.expireStaleOrders({ now });
    expect(secondPass).toEqual({
      expiredCount: 0,
      expiredOrderIds: [],
    });
  });

  it("delegates restoreOrderStockAtomic for admin cancellation", async () => {
    const store: OrderExpiryStore = {
      findExpiredPendingOrderIds: vi.fn().mockResolvedValue([]),
      restoreOrderStockAtomic: vi.fn().mockResolvedValue(true),
    };

    const service = createOrderExpiryService(store);
    const restored = await service.restoreOrderStockAtomic("ord-9", "CANCELLED");

    expect(restored).toBe(true);
    expect(store.restoreOrderStockAtomic).toHaveBeenCalledWith(
      "ord-9",
      "CANCELLED",
      expect.any(Date)
    );
  });
});
