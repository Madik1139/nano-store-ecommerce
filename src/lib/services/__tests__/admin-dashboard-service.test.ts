import { describe, expect, it, vi } from "vitest";
import { createAdminDashboardService } from "@/lib/services/admin-dashboard-service";

describe("adminDashboardService", () => {
  it("runs lazy expiry first and returns computed revenue and low stock variants", async () => {
    const expireStaleOrders = vi.fn(async () => ({
      expiredCount: 2,
      expiredOrderIds: ["o-exp-1", "o-exp-2"],
    }));
    const getDashboardSnapshot = vi.fn(async () => ({
      orders: [
        {
          status: "PROCESSING" as const,
          totalAmount: 149000,
          createdAt: "2026-12-30T03:00:00.000Z",
        },
        {
          status: "WAITING_VERIFICATION" as const,
          totalAmount: 179000,
          createdAt: "2026-12-30T04:00:00.000Z",
        },
      ],
      lowStockVariants: [
        {
          id: "var-1",
          productId: "prod-1",
          productName: "Clara Dress",
          productSlug: "clara-dress",
          categoryName: "Dress",
          sku: "NS-CLR-M",
          colorName: "Sky Blue",
          colorHex: "#7DD3FC",
          sizeLabel: "M",
          ageLabel: "7–8 Thn",
          stock: 2,
          imageUrl: "/images/products/dress-clara-sky.jpg",
        },
      ],
      activeProductCount: 8,
    }));

    const service = createAdminDashboardService({
      adminOrderRepo: { getDashboardSnapshot },
      expireStaleOrders,
      now: () => new Date("2026-12-30T10:00:00.000Z"),
    });

    const result = await service.getOverview();
    expect(expireStaleOrders).toHaveBeenCalledTimes(1);
    expect(result.expiredCount).toBe(2);
    expect(result.metrics.todayRevenue).toBe(149000);
    expect(result.metrics.statusCounts.WAITING_VERIFICATION).toBe(1);
    expect(result.lowStockVariants).toHaveLength(1);
    expect(result.activeProductCount).toBe(8);
  });
});
