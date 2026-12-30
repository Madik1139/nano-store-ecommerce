import { ORDER_STATUSES, type OrderStatus } from "@/lib/constants";
import { assertCanTransitionOrderStatus } from "@/lib/domain/order-state";
import {
  InvalidOrderTransitionError,
  NotFoundError,
  ValidationError,
} from "@/lib/errors";
import {
  expireStaleOrders,
  type ExpireStaleOrdersOptions,
  type ExpireStaleOrdersResult,
} from "@/lib/orders/expire";
import {
  adminOrderRepository,
  type AdminOrderDetailDTO,
  type AdminOrderDetailedPage,
  type AdminOrderQueryOptions,
  type AdminOrderRepository,
} from "@/lib/repositories/admin-order-repository";
import {
  orderRepository,
  type OrderRepository,
  type OrderSummaryRecord,
} from "@/lib/repositories/order-repository";
import {
  storeSettingsRepository,
  type StoreSettingsRepository,
} from "@/lib/repositories/store-settings-repository";

export interface AdminOrderListDTO {
  orders: OrderSummaryRecord[];
  expiredCount: number;
}

export interface AdminOrderDetailedListDTO extends AdminOrderDetailedPage {
  expiredCount: number;
}

export interface AdminOrderPrintDTO {
  order: AdminOrderDetailDTO;
  storeName: string;
  originLabel: string;
  whatsappNumber: string;
}

export interface AdminOrderServiceDeps {
  orderRepo: OrderRepository;
  adminOrderRepo: AdminOrderRepository;
  storeSettingsRepo: StoreSettingsRepository;
  expireStaleOrders: (
    options?: ExpireStaleOrdersOptions
  ) => Promise<ExpireStaleOrdersResult>;
  now?: () => Date;
}

export function createAdminOrderService(deps: AdminOrderServiceDeps) {
  const getNow = deps.now ?? (() => new Date());

  async function requireOrder(orderId: string): Promise<AdminOrderDetailDTO> {
    const order = await deps.adminOrderRepo.findOrderById(orderId);
    if (!order) {
      throw new NotFoundError("Pesanan tidak ditemukan.");
    }
    return order;
  }

  return {
    async listOrders(status?: OrderStatus): Promise<AdminOrderListDTO> {
      const expiry = await deps.expireStaleOrders();
      const orders = await deps.orderRepo.listAdminOrders(status);

      return {
        orders,
        expiredCount: expiry.expiredCount,
      };
    },

    async listOrdersDetailed(
      options: AdminOrderQueryOptions = {}
    ): Promise<AdminOrderDetailedListDTO> {
      const expiry = await deps.expireStaleOrders();
      const pageData = await deps.adminOrderRepo.listOrdersDetailed(options);

      return {
        ...pageData,
        expiredCount: expiry.expiredCount,
      };
    },

    async getOrderForPrint(orderNumber: string): Promise<AdminOrderPrintDTO | null> {
      const [order, settings] = await Promise.all([
        deps.adminOrderRepo.findOrderByNumber(orderNumber),
        deps.storeSettingsRepo.getSettings(),
      ]);

      if (!order) return null;

      return {
        order,
        storeName: settings.storeName,
        originLabel: settings.originLabel,
        whatsappNumber: settings.whatsappNumber,
      };
    },

    async approvePayment(
      orderId: string,
      adminUserId: string
    ): Promise<AdminOrderDetailDTO> {
      const current = await requireOrder(orderId);
      assertCanTransitionOrderStatus(current.status, ORDER_STATUSES.PROCESSING);

      const updated = await deps.adminOrderRepo.approvePaymentAtomic({
        orderId,
        adminUserId,
        now: getNow(),
      });
      if (!updated) {
        throw new InvalidOrderTransitionError(
          current.status,
          ORDER_STATUSES.PROCESSING,
          "Status pesanan sudah berubah. Muat ulang halaman lalu coba kembali."
        );
      }

      return requireOrder(orderId);
    },

    async rejectPayment(
      orderId: string,
      adminUserId: string,
      rejectionReason: string
    ): Promise<AdminOrderDetailDTO> {
      const reason = rejectionReason.trim();
      if (reason.length < 5) {
        throw new ValidationError("Alasan penolakan minimal 5 karakter.");
      }

      const current = await requireOrder(orderId);
      assertCanTransitionOrderStatus(current.status, ORDER_STATUSES.PENDING_PAYMENT);

      const updated = await deps.adminOrderRepo.rejectPaymentAtomic({
        orderId,
        adminUserId,
        rejectionReason: reason,
      });
      if (!updated) {
        throw new InvalidOrderTransitionError(
          current.status,
          ORDER_STATUSES.PENDING_PAYMENT,
          "Bukti bayar tidak dapat ditolak pada status pesanan saat ini."
        );
      }

      return requireOrder(orderId);
    },

    async shipOrder(
      orderId: string,
      trackingNumber: string
    ): Promise<AdminOrderDetailDTO> {
      const cleanResi = trackingNumber.trim();
      if (cleanResi.length < 3) {
        throw new ValidationError("Nomor resi minimal 3 karakter.");
      }

      const current = await requireOrder(orderId);
      assertCanTransitionOrderStatus(current.status, ORDER_STATUSES.SHIPPED);

      const updated = await deps.adminOrderRepo.markShippedAtomic({
        orderId,
        trackingNumber: cleanResi,
      });
      if (!updated) {
        throw new InvalidOrderTransitionError(
          current.status,
          ORDER_STATUSES.SHIPPED,
          "Nomor resi hanya dapat disimpan untuk pesanan berstatus Sedang Diproses."
        );
      }

      return requireOrder(orderId);
    },

    async completeOrder(orderId: string): Promise<AdminOrderDetailDTO> {
      const current = await requireOrder(orderId);
      assertCanTransitionOrderStatus(current.status, ORDER_STATUSES.COMPLETED);

      const updated = await deps.adminOrderRepo.markCompletedAtomic(orderId);
      if (!updated) {
        throw new InvalidOrderTransitionError(
          current.status,
          ORDER_STATUSES.COMPLETED,
          "Hanya pesanan berstatus Dikirim yang dapat diselesaikan."
        );
      }

      return requireOrder(orderId);
    },

    async cancelOrder(orderId: string): Promise<AdminOrderDetailDTO> {
      const current = await requireOrder(orderId);
      assertCanTransitionOrderStatus(current.status, ORDER_STATUSES.CANCELLED);

      const cancelled = await deps.adminOrderRepo.cancelOrderAndRestoreStockAtomic({
        orderId,
        now: getNow(),
      });
      if (!cancelled) {
        throw new InvalidOrderTransitionError(
          current.status,
          ORDER_STATUSES.CANCELLED,
          "Pesanan tidak dapat dibatalkan atau stok sudah pernah dikembalikan."
        );
      }

      return requireOrder(orderId);
    },
  };
}

export const adminOrderService = createAdminOrderService({
  orderRepo: orderRepository,
  adminOrderRepo: adminOrderRepository,
  storeSettingsRepo: storeSettingsRepository,
  expireStaleOrders,
});
