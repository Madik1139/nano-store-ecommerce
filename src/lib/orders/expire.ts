import type { Prisma } from "@prisma/client";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/constants";
import { prisma } from "@/lib/db";

export type RestorableOrderTargetStatus = "EXPIRED" | "CANCELLED";

export interface ExpireStaleOrdersOptions {
  orderId?: string;
  orderNumber?: string;
  variantIds?: string[];
  limit?: number;
  now?: Date;
}

export interface ExpireStaleOrdersResult {
  expiredCount: number;
  expiredOrderIds: string[];
}

export interface OrderExpiryStore {
  findExpiredPendingOrderIds(options: {
    orderId?: string;
    orderNumber?: string;
    variantIds?: string[];
    limit: number;
    now: Date;
  }): Promise<string[]>;
  restoreOrderStockAtomic(
    orderId: string,
    targetStatus: RestorableOrderTargetStatus,
    now: Date
  ): Promise<boolean>;
}

const DEFAULT_BATCH_LIMIT = 50;

export class PrismaOrderExpiryStore implements OrderExpiryStore {
  async findExpiredPendingOrderIds(options: {
    orderId?: string;
    orderNumber?: string;
    variantIds?: string[];
    limit: number;
    now: Date;
  }): Promise<string[]> {
    const where: Prisma.OrderWhereInput = {
      status: ORDER_STATUSES.PENDING_PAYMENT,
      stockRestoredAt: null,
      expiresAt: { lte: options.now },
    };

    if (options.orderId?.trim()) {
      where.id = options.orderId.trim();
    }

    if (options.orderNumber?.trim()) {
      where.orderNumber = options.orderNumber.trim().toUpperCase();
    }

    if (options.variantIds && options.variantIds.length > 0) {
      where.items = {
        some: {
          variantId: { in: options.variantIds },
        },
      };
    }

    const orders = await prisma.order.findMany({
      where,
      select: { id: true },
      orderBy: { expiresAt: "asc" },
      take: Math.max(1, Math.min(200, options.limit)),
    });

    return orders.map((order) => order.id);
  }

  async restoreOrderStockAtomic(
    orderId: string,
    targetStatus: RestorableOrderTargetStatus,
    now: Date
  ): Promise<boolean> {
    return prisma.$transaction(async (tx) => {
      // Idempotency guard: lock row only if still unpaid/unverified and stock not yet restored
      const locked = await tx.order.updateMany({
        where: {
          id: orderId,
          status: {
            in: [
              ORDER_STATUSES.PENDING_PAYMENT,
              ORDER_STATUSES.WAITING_VERIFICATION,
            ],
          },
          stockRestoredAt: null,
        },
        data: {
          status: targetStatus,
          stockRestoredAt: now,
        },
      });

      if (locked.count !== 1) {
        return false;
      }

      await tx.payment.updateMany({
        where: {
          orderId,
          status: { not: PAYMENT_STATUSES.PAID },
        },
        data: {
          status: PAYMENT_STATUSES.EXPIRED,
        },
      });

      const items = await tx.orderItem.findMany({
        where: { orderId },
        select: {
          variantId: true,
          quantity: true,
        },
      });

      for (const item of items) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: {
            stock: { increment: item.quantity },
          },
        });
      }

      return true;
    });
  }
}

export function createOrderExpiryService(store: OrderExpiryStore) {
  return {
    async restoreOrderStockAtomic(
      orderId: string,
      targetStatus: RestorableOrderTargetStatus,
      now: Date = new Date()
    ): Promise<boolean> {
      return store.restoreOrderStockAtomic(orderId, targetStatus, now);
    },

    async expireStaleOrders(
      options: ExpireStaleOrdersOptions = {}
    ): Promise<ExpireStaleOrdersResult> {
      const now = options.now ?? new Date();
      const limit = options.limit ?? DEFAULT_BATCH_LIMIT;

      const candidateIds = await store.findExpiredPendingOrderIds({
        orderId: options.orderId,
        orderNumber: options.orderNumber,
        variantIds: options.variantIds,
        limit,
        now,
      });

      const expiredOrderIds: string[] = [];
      for (const orderId of candidateIds) {
        const restored = await store.restoreOrderStockAtomic(
          orderId,
          ORDER_STATUSES.EXPIRED,
          now
        );
        if (restored) {
          expiredOrderIds.push(orderId);
        }
      }

      return {
        expiredCount: expiredOrderIds.length,
        expiredOrderIds,
      };
    },
  };
}

const defaultOrderExpiryService = createOrderExpiryService(
  new PrismaOrderExpiryStore()
);

export async function restoreOrderStockAtomic(
  orderId: string,
  targetStatus: RestorableOrderTargetStatus
): Promise<boolean> {
  return defaultOrderExpiryService.restoreOrderStockAtomic(orderId, targetStatus);
}

export async function expireStaleOrders(
  options: ExpireStaleOrdersOptions = {}
): Promise<ExpireStaleOrdersResult> {
  return defaultOrderExpiryService.expireStaleOrders(options);
}
