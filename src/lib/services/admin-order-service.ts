import type { OrderStatus } from "@/lib/constants";
import {
  expireStaleOrders,
  type ExpireStaleOrdersOptions,
  type ExpireStaleOrdersResult,
} from "@/lib/orders/expire";
import {
  orderRepository,
  type OrderRepository,
  type OrderSummaryRecord,
} from "@/lib/repositories/order-repository";

export interface AdminOrderListDTO {
  orders: OrderSummaryRecord[];
  expiredCount: number;
}

export interface AdminOrderServiceDeps {
  orderRepo: OrderRepository;
  expireStaleOrders: (
    options?: ExpireStaleOrdersOptions
  ) => Promise<ExpireStaleOrdersResult>;
}

export function createAdminOrderService(deps: AdminOrderServiceDeps) {
  return {
    async listOrders(status?: OrderStatus): Promise<AdminOrderListDTO> {
      // Lazy Expiry Check before loading /admin/pesanan
      const expiry = await deps.expireStaleOrders();
      const orders = await deps.orderRepo.listAdminOrders(status);

      return {
        orders,
        expiredCount: expiry.expiredCount,
      };
    },
  };
}

export const adminOrderService = createAdminOrderService({
  orderRepo: orderRepository,
  expireStaleOrders,
});
