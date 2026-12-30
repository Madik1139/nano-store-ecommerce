import type { Prisma } from "@prisma/client";
import type { BankAccountSnapshot } from "@/lib/adapters/payment/types";
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  STORE_DEFAULTS,
  type OrderStatus,
  type PaymentProviderType,
  type PaymentStatus,
} from "@/lib/constants";
import { prisma } from "@/lib/db";
import type { DashboardOrderMetricInput } from "@/lib/domain/admin";
import { createEmptyOrderStatusCounts } from "@/lib/domain/admin";

export interface LowStockVariantDTO {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  categoryName: string;
  sku: string;
  colorName: string;
  colorHex: string;
  sizeLabel: string;
  ageLabel: string | null;
  stock: number;
  imageUrl: string;
}

export interface AdminOrderItemDTO {
  id: string;
  variantId: string;
  productNameSnapshot: string;
  variantLabelSnapshot: string;
  priceSnapshot: number;
  weightGramSnapshot: number;
  quantity: number;
  imageUrlSnapshot: string;
}

export interface AdminOrderPaymentDTO {
  id: string;
  provider: PaymentProviderType;
  channel: string | null;
  amount: number;
  status: PaymentStatus;
  bankAccounts: BankAccountSnapshot[];
  proofImageUrl: string | null;
  rejectionReason: string | null;
  verifiedByUserId: string | null;
  paidAt: string | null;
}

export interface AdminOrderDetailDTO {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  shippingAddress: string;
  destinationLabel: string;
  courierCode: string;
  courierService: string;
  shippingCost: number;
  subtotal: number;
  uniqueCode: number;
  totalAmount: number;
  trackingNumber: string | null;
  notes: string | null;
  expiresAt: string;
  stockRestoredAt: string | null;
  createdAt: string;
  items: AdminOrderItemDTO[];
  payment: AdminOrderPaymentDTO | null;
}

export interface DashboardSnapshot {
  orders: DashboardOrderMetricInput[];
  lowStockVariants: LowStockVariantDTO[];
  activeProductCount: number;
}

export interface AdminOrderQueryOptions {
  status?: OrderStatus;
  q?: string;
  page?: number;
  pageSize?: number;
}

export interface AdminOrderDetailedPage {
  orders: AdminOrderDetailDTO[];
  statusCounts: Record<OrderStatus, number>;
  totalFilteredCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AdminOrderRepository {
  getDashboardSnapshot(lowStockThreshold?: number): Promise<DashboardSnapshot>;
  listOrdersDetailed(options?: AdminOrderQueryOptions): Promise<AdminOrderDetailedPage>;
  findOrderById(orderId: string): Promise<AdminOrderDetailDTO | null>;
  findOrderByNumber(orderNumber: string): Promise<AdminOrderDetailDTO | null>;
  approvePaymentAtomic(input: {
    orderId: string;
    adminUserId: string;
    now: Date;
  }): Promise<boolean>;
  rejectPaymentAtomic(input: {
    orderId: string;
    adminUserId: string;
    rejectionReason: string;
  }): Promise<boolean>;
  markShippedAtomic(input: {
    orderId: string;
    trackingNumber: string;
  }): Promise<boolean>;
  markCompletedAtomic(orderId: string): Promise<boolean>;
  cancelOrderAndRestoreStockAtomic(input: {
    orderId: string;
    now: Date;
  }): Promise<boolean>;
}

const ADMIN_ORDER_INCLUDE = {
  items: { orderBy: { id: "asc" } },
  payment: true,
} satisfies Prisma.OrderInclude;

type PrismaAdminOrder = Prisma.OrderGetPayload<{
  include: typeof ADMIN_ORDER_INCLUDE;
}>;

function parseBankAccounts(raw: unknown): BankAccountSnapshot[] {
  if (!Array.isArray(raw)) return [];
  const result: BankAccountSnapshot[] = [];
  for (const item of raw) {
    if (typeof item !== "object" || item === null) continue;
    const rec = item as Record<string, unknown>;
    const bankName = typeof rec.bankName === "string" ? rec.bankName : "";
    const accountNumber = typeof rec.accountNumber === "string" ? rec.accountNumber : "";
    const accountHolder = typeof rec.accountHolder === "string" ? rec.accountHolder : "";
    if (bankName && accountNumber) {
      result.push({ bankName, accountNumber, accountHolder });
    }
  }
  return result;
}

function mapAdminOrder(order: PrismaAdminOrder): AdminOrderDetailDTO {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    customerEmail: order.customerEmail,
    shippingAddress: order.shippingAddress,
    destinationLabel: order.destinationLabel,
    courierCode: order.courierCode,
    courierService: order.courierService,
    shippingCost: order.shippingCost,
    subtotal: order.subtotal,
    uniqueCode: order.uniqueCode,
    totalAmount: order.totalAmount,
    trackingNumber: order.trackingNumber,
    notes: order.notes,
    expiresAt: order.expiresAt.toISOString(),
    stockRestoredAt: order.stockRestoredAt ? order.stockRestoredAt.toISOString() : null,
    createdAt: order.createdAt.toISOString(),
    items: order.items.map((item) => ({
      id: item.id,
      variantId: item.variantId,
      productNameSnapshot: item.productNameSnapshot,
      variantLabelSnapshot: item.variantLabelSnapshot,
      priceSnapshot: item.priceSnapshot,
      weightGramSnapshot: item.weightGramSnapshot,
      quantity: item.quantity,
      imageUrlSnapshot: item.imageUrlSnapshot,
    })),
    payment: order.payment
      ? {
          id: order.payment.id,
          provider: order.payment.provider,
          channel: order.payment.channel,
          amount: order.payment.amount,
          status: order.payment.status,
          bankAccounts: parseBankAccounts(order.payment.bankAccountSnapshot),
          proofImageUrl: order.payment.proofImageUrl,
          rejectionReason: order.payment.rejectionReason,
          verifiedByUserId: order.payment.verifiedByUserId,
          paidAt: order.payment.paidAt ? order.payment.paidAt.toISOString() : null,
        }
      : null,
  };
}

export class PrismaAdminOrderRepository implements AdminOrderRepository {
  async getDashboardSnapshot(
    lowStockThreshold: number = STORE_DEFAULTS.LOW_STOCK_THRESHOLD
  ): Promise<DashboardSnapshot> {
    const [orderRows, lowStockRows, activeProductCount] = await Promise.all([
      prisma.order.findMany({
        select: {
          status: true,
          totalAmount: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.productVariant.findMany({
        where: {
          isActive: true,
          stock: { lte: lowStockThreshold },
          product: { isActive: true },
        },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              slug: true,
              category: { select: { name: true } },
              images: {
                orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
                take: 1,
                select: { url: true },
              },
            },
          },
        },
        orderBy: [{ stock: "asc" }, { sku: "asc" }],
        take: 30,
      }),
      prisma.product.count({ where: { isActive: true } }),
    ]);

    return {
      orders: orderRows.map((row) => ({
        status: row.status,
        totalAmount: row.totalAmount,
        createdAt: row.createdAt.toISOString(),
      })),
      lowStockVariants: lowStockRows.map((variant) => ({
        id: variant.id,
        productId: variant.product.id,
        productName: variant.product.name,
        productSlug: variant.product.slug,
        categoryName: variant.product.category.name,
        sku: variant.sku,
        colorName: variant.colorName,
        colorHex: variant.colorHex,
        sizeLabel: variant.sizeLabel,
        ageLabel: variant.ageLabel,
        stock: variant.stock,
        imageUrl: variant.product.images[0]?.url ?? "/logo.png",
      })),
      activeProductCount,
    };
  }

  async listOrdersDetailed(
    options: AdminOrderQueryOptions = {}
  ): Promise<AdminOrderDetailedPage> {
    const pageSize = Math.max(1, Math.min(100, Math.floor(options.pageSize ?? 25)));
    const requestedPage = Math.max(1, Math.floor(options.page ?? 1));
    const search = options.q?.trim() ?? "";

    const where: Prisma.OrderWhereInput = {
      ...(options.status ? { status: options.status } : {}),
      ...(search
        ? {
            OR: [
              { orderNumber: { contains: search, mode: "insensitive" } },
              { customerName: { contains: search, mode: "insensitive" } },
              { customerPhone: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [groupedCounts, totalFilteredCount] = await Promise.all([
      prisma.order.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.order.count({ where }),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalFilteredCount / pageSize));
    const page = Math.min(requestedPage, totalPages);

    const rows = await prisma.order.findMany({
      where,
      include: ADMIN_ORDER_INCLUDE,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    const statusCounts = createEmptyOrderStatusCounts();
    for (const group of groupedCounts) {
      statusCounts[group.status] = group._count._all;
    }

    return {
      orders: rows.map(mapAdminOrder),
      statusCounts,
      totalFilteredCount,
      page,
      pageSize,
      totalPages,
    };
  }

  async findOrderById(orderId: string): Promise<AdminOrderDetailDTO | null> {
    const row = await prisma.order.findUnique({
      where: { id: orderId },
      include: ADMIN_ORDER_INCLUDE,
    });
    return row ? mapAdminOrder(row) : null;
  }

  async findOrderByNumber(orderNumber: string): Promise<AdminOrderDetailDTO | null> {
    const normalized = orderNumber.trim().toUpperCase();
    if (!normalized) return null;
    const row = await prisma.order.findUnique({
      where: { orderNumber: normalized },
      include: ADMIN_ORDER_INCLUDE,
    });
    return row ? mapAdminOrder(row) : null;
  }

  async approvePaymentAtomic(input: {
    orderId: string;
    adminUserId: string;
    now: Date;
  }): Promise<boolean> {
    return prisma.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: {
          id: input.orderId,
          status: {
            in: [ORDER_STATUSES.WAITING_VERIFICATION, ORDER_STATUSES.PENDING_PAYMENT],
          },
        },
        data: { status: ORDER_STATUSES.PROCESSING },
      });

      if (updated.count !== 1) {
        return false;
      }

      await tx.payment.update({
        where: { orderId: input.orderId },
        data: {
          status: PAYMENT_STATUSES.PAID,
          rejectionReason: null,
          verifiedByUserId: input.adminUserId,
          paidAt: input.now,
        },
      });

      return true;
    });
  }

  async rejectPaymentAtomic(input: {
    orderId: string;
    adminUserId: string;
    rejectionReason: string;
  }): Promise<boolean> {
    return prisma.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: {
          id: input.orderId,
          status: ORDER_STATUSES.WAITING_VERIFICATION,
        },
        data: { status: ORDER_STATUSES.PENDING_PAYMENT },
      });

      if (updated.count !== 1) {
        return false;
      }

      await tx.payment.update({
        where: { orderId: input.orderId },
        data: {
          status: PAYMENT_STATUSES.REJECTED,
          rejectionReason: input.rejectionReason,
          verifiedByUserId: input.adminUserId,
        },
      });

      return true;
    });
  }

  async markShippedAtomic(input: {
    orderId: string;
    trackingNumber: string;
  }): Promise<boolean> {
    const updated = await prisma.order.updateMany({
      where: {
        id: input.orderId,
        status: ORDER_STATUSES.PROCESSING,
      },
      data: {
        status: ORDER_STATUSES.SHIPPED,
        trackingNumber: input.trackingNumber,
      },
    });
    return updated.count === 1;
  }

  async markCompletedAtomic(orderId: string): Promise<boolean> {
    const updated = await prisma.order.updateMany({
      where: {
        id: orderId,
        status: ORDER_STATUSES.SHIPPED,
      },
      data: {
        status: ORDER_STATUSES.COMPLETED,
      },
    });
    return updated.count === 1;
  }

  async cancelOrderAndRestoreStockAtomic(input: {
    orderId: string;
    now: Date;
  }): Promise<boolean> {
    return prisma.$transaction(async (tx) => {
      const locked = await tx.order.updateMany({
        where: {
          id: input.orderId,
          status: {
            in: [
              ORDER_STATUSES.PENDING_PAYMENT,
              ORDER_STATUSES.WAITING_VERIFICATION,
              ORDER_STATUSES.PROCESSING,
            ],
          },
          stockRestoredAt: null,
        },
        data: {
          status: ORDER_STATUSES.CANCELLED,
          stockRestoredAt: input.now,
        },
      });

      if (locked.count !== 1) {
        return false;
      }

      // Preserve PAID payment records for manual refund audit trail
      await tx.payment.updateMany({
        where: {
          orderId: input.orderId,
          status: { not: PAYMENT_STATUSES.PAID },
        },
        data: {
          status: PAYMENT_STATUSES.EXPIRED,
        },
      });

      const items = await tx.orderItem.findMany({
        where: { orderId: input.orderId },
        select: { variantId: true, quantity: true },
      });

      for (const item of items) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        });
      }

      return true;
    });
  }
}

export const adminOrderRepository: AdminOrderRepository =
  new PrismaAdminOrderRepository();
