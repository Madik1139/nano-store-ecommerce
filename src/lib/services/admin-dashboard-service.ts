import {
  computeDashboardMetrics,
  type DashboardMetrics,
} from "@/lib/domain/admin";
import {
  expireStaleOrders,
  type ExpireStaleOrdersOptions,
  type ExpireStaleOrdersResult,
} from "@/lib/orders/expire";
import {
  adminOrderRepository,
  type AdminOrderRepository,
  type LowStockVariantDTO,
} from "@/lib/repositories/admin-order-repository";

export interface AdminDashboardOverviewDTO {
  metrics: DashboardMetrics;
  lowStockVariants: LowStockVariantDTO[];
  activeProductCount: number;
  expiredCount: number;
}

export interface AdminDashboardServiceDeps {
  adminOrderRepo: Pick<AdminOrderRepository, "getDashboardSnapshot">;
  expireStaleOrders: (
    options?: ExpireStaleOrdersOptions
  ) => Promise<ExpireStaleOrdersResult>;
  now?: () => Date;
}

export function createAdminDashboardService(deps: AdminDashboardServiceDeps) {
  const getNow = deps.now ?? (() => new Date());

  return {
    async getOverview(): Promise<AdminDashboardOverviewDTO> {
      const expiry = await deps.expireStaleOrders();
      const snapshot = await deps.adminOrderRepo.getDashboardSnapshot();
      const metrics = computeDashboardMetrics(snapshot.orders, getNow());

      return {
        metrics,
        lowStockVariants: snapshot.lowStockVariants,
        activeProductCount: snapshot.activeProductCount,
        expiredCount: expiry.expiredCount,
      };
    },
  };
}

export const adminDashboardService = createAdminDashboardService({
  adminOrderRepo: adminOrderRepository,
  expireStaleOrders,
});
