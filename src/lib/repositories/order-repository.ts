import { randomBytes } from "crypto";
import type { Prisma } from "@prisma/client";
import type { BankAccountSnapshot } from "@/lib/adapters/payment/types";
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  type OrderStatus,
  type PaymentProviderType,
  type PaymentStatus,
} from "@/lib/constants";
import { prisma } from "@/lib/db";
import { InsufficientStockError } from "@/lib/errors";
import { formatOrderNumber } from "@/lib/format";

export interface AuthoritativeVariantRecord {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  basePrice: number;
  weightGram: number;
  colorName: string;
  sizeLabel: string;
  ageLabel: string | null;
  priceOverride: number | null;
  stock: number;
  isActive: boolean;
  productIsActive: boolean;
  imageUrl: string;
}

export interface CreateOrderItemSnapshotInput {
  variantId: string;
  productNameSnapshot: string;
  variantLabelSnapshot: string;
  priceSnapshot: number;
  weightGramSnapshot: number;
  quantity: number;
  imageUrlSnapshot: string;
}

export interface CreateOrderAtomicInput {
  userId: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  shippingAddress: string;
  destinationSubdistrictId: string;
  destinationLabel: string;
  courierCode: string;
  courierService: string;
  shippingCost: number;
  subtotal: number;
  uniqueCode: number;
  totalAmount: number;
  notes: string | null;
  expiresAt: Date;
  paymentProvider: PaymentProviderType;
  bankAccountSnapshot: BankAccountSnapshot[];
  items: CreateOrderItemSnapshotInput[];
  saveAddress?: {
    label: string;
    postalCode: string;
  };
  now?: Date;
}

export interface OrderItemDTO {
  id: string;
  variantId: string;
  productNameSnapshot: string;
  variantLabelSnapshot: string;
  priceSnapshot: number;
  weightGramSnapshot: number;
  quantity: number;
  imageUrlSnapshot: string;
}

export interface OrderPaymentDTO {
  id: string;
  provider: PaymentProviderType;
  channel: string | null;
  amount: number;
  status: PaymentStatus;
  bankAccounts: BankAccountSnapshot[];
  proofImageUrl: string | null;
  rejectionReason: string | null;
  snapToken: string | null;
  paidAt: string | null;
}

export interface OrderDetailRecord {
  id: string;
  orderNumber: string;
  userId: string | null;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  shippingAddress: string;
  destinationSubdistrictId: string;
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
  createdAt: string;
  items: OrderItemDTO[];
  payment: OrderPaymentDTO | null;
}

export interface OrderSummaryRecord {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  destinationLabel: string;
  courierCode: string;
  courierService: string;
  totalAmount: number;
  itemCount: number;
  trackingNumber: string | null;
  paymentStatus: PaymentStatus | null;
  proofImageUrl: string | null;
  createdAt: string;
  expiresAt: string;
}

export interface OrderRepository {
  findAuthoritativeVariants(variantIds: string[]): Promise<AuthoritativeVariantRecord[]>;
  getActivePendingUniqueCodes(now?: Date): Promise<Set<number>>;
  createOrderAtomic(input: CreateOrderAtomicInput): Promise<OrderDetailRecord>;
  updatePaymentSnapToken(orderId: string, snapToken: string): Promise<void>;
  findOrderDetailByNumber(orderNumber: string): Promise<OrderDetailRecord | null>;
  submitPaymentProof(orderId: string, proofImageUrl: string): Promise<OrderDetailRecord>;
  markMidtransPaidIdempotent(input: {
    orderId: string;
    channel?: string;
    externalId?: string;
    rawPayload: Record<string, unknown>;
    paidAt: Date;
  }): Promise<{ updated: boolean; currentStatus: OrderStatus }>;
  saveRawWebhookPayload(
    orderId: string,
    rawPayload: Record<string, unknown>
  ): Promise<void>;
  linkGuestOrdersByEmail(userId: string, email: string): Promise<number>;
  listOrdersForCustomer(userId: string, email: string): Promise<OrderSummaryRecord[]>;
  listAdminOrders(status?: OrderStatus): Promise<OrderSummaryRecord[]>;
}

const ORDER_DETAIL_INCLUDE = {
  items: {
    orderBy: { id: "asc" },
  },
  payment: true,
} satisfies Prisma.OrderInclude;

type PrismaOrderWithDetail = Prisma.OrderGetPayload<{
  include: typeof ORDER_DETAIL_INCLUDE;
}>;

function toInputJson(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

function parseBankAccounts(raw: unknown): BankAccountSnapshot[] {
  if (!Array.isArray(raw)) {
    return [];
  }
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

function mapOrderToDetail(order: PrismaOrderWithDetail): OrderDetailRecord {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    userId: order.userId,
    status: order.status,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    customerEmail: order.customerEmail,
    shippingAddress: order.shippingAddress,
    destinationSubdistrictId: order.destinationSubdistrictId,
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
          snapToken: order.payment.snapToken,
          paidAt: order.payment.paidAt ? order.payment.paidAt.toISOString() : null,
        }
      : null,
  };
}

const ORDER_SUFFIX_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateOrderRandomSuffix(length = 4): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += ORDER_SUFFIX_ALPHABET[bytes[i]! % ORDER_SUFFIX_ALPHABET.length];
  }
  return out;
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

export class PrismaOrderRepository implements OrderRepository {
  async findAuthoritativeVariants(
    variantIds: string[]
  ): Promise<AuthoritativeVariantRecord[]> {
    const uniqueIds = [...new Set(variantIds)];
    if (uniqueIds.length === 0) {
      return [];
    }

    const rows = await prisma.productVariant.findMany({
      where: { id: { in: uniqueIds } },
      include: {
        product: {
          include: {
            images: {
              orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
            },
          },
        },
      },
    });

    return rows.map((variant) => {
      const matchingColorImage = variant.product.images.find(
        (img) =>
          img.colorName &&
          img.colorName.trim().toLowerCase() === variant.colorName.trim().toLowerCase()
      );
      const fallbackImage = variant.product.images[0];

      return {
        id: variant.id,
        productId: variant.productId,
        productName: variant.product.name,
        productSlug: variant.product.slug,
        basePrice: variant.product.basePrice,
        weightGram: variant.product.weightGram,
        colorName: variant.colorName,
        sizeLabel: variant.sizeLabel,
        ageLabel: variant.ageLabel,
        priceOverride: variant.priceOverride,
        stock: variant.stock,
        isActive: variant.isActive,
        productIsActive: variant.product.isActive,
        imageUrl: matchingColorImage?.url ?? fallbackImage?.url ?? "/logo.png",
      };
    });
  }

  async getActivePendingUniqueCodes(now: Date = new Date()): Promise<Set<number>> {
    const rows = await prisma.order.findMany({
      where: {
        status: ORDER_STATUSES.PENDING_PAYMENT,
        expiresAt: { gt: now },
        uniqueCode: { gt: 0 },
      },
      select: { uniqueCode: true },
    });
    return new Set(rows.map((row) => row.uniqueCode));
  }

  async createOrderAtomic(input: CreateOrderAtomicInput): Promise<OrderDetailRecord> {
    const now = input.now ?? new Date();
    const datePrefix = formatOrderNumber(now, 1).slice(0, 12); // "NS-YYYYMMDD-"

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const created = await prisma.$transaction(async (tx) => {
          // 1. Conditional atomic stock deduction for every requested variant
          for (const item of input.items) {
            const updated = await tx.productVariant.updateMany({
              where: {
                id: item.variantId,
                isActive: true,
                stock: { gte: item.quantity },
              },
              data: {
                stock: { decrement: item.quantity },
              },
            });

            if (updated.count !== 1) {
              throw new InsufficientStockError(
                `Stok untuk ${item.productNameSnapshot} (${item.variantLabelSnapshot}) tidak mencukupi. Silakan periksa kembali keranjang Anda.`
              );
            }
          }

          // 2. Determine next daily sequence number
          const latestToday = await tx.order.findFirst({
            where: {
              orderNumber: { startsWith: datePrefix },
            },
            orderBy: { orderNumber: "desc" },
            select: { orderNumber: true },
          });

          const lastSeqPart = latestToday
            ? latestToday.orderNumber.slice(datePrefix.length).split("-")[0] ?? ""
            : "";
          const lastSeq = Number.parseInt(lastSeqPart, 10) || 0;
          const orderNumber = formatOrderNumber(
            now,
            lastSeq + 1 + attempt,
            generateOrderRandomSuffix(4)
          );

          // 3. Create Order + OrderItem snapshots + initial Payment record
          const order = await tx.order.create({
            data: {
              orderNumber,
              userId: input.userId,
              status: ORDER_STATUSES.PENDING_PAYMENT,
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
              notes: input.notes,
              expiresAt: input.expiresAt,
              items: {
                create: input.items.map((item) => ({
                  variantId: item.variantId,
                  productNameSnapshot: item.productNameSnapshot,
                  variantLabelSnapshot: item.variantLabelSnapshot,
                  priceSnapshot: item.priceSnapshot,
                  weightGramSnapshot: item.weightGramSnapshot,
                  quantity: item.quantity,
                  imageUrlSnapshot: item.imageUrlSnapshot,
                })),
              },
              payment: {
                create: {
                  provider: input.paymentProvider,
                  amount: input.totalAmount,
                  status: PAYMENT_STATUSES.PENDING,
                  bankAccountSnapshot:
                    input.bankAccountSnapshot.length > 0
                      ? toInputJson(input.bankAccountSnapshot)
                      : undefined,
                },
              },
            },
            include: ORDER_DETAIL_INCLUDE,
          });

          // 4. Optionally save address to customer's address book
          if (input.userId && input.saveAddress) {
            const existingCount = await tx.address.count({
              where: { userId: input.userId },
            });
            await tx.address.create({
              data: {
                userId: input.userId,
                label: input.saveAddress.label || "Alamat Pengiriman",
                recipientName: input.customerName,
                phone: input.customerPhone,
                addressLine: input.shippingAddress,
                subdistrictId: input.destinationSubdistrictId,
                destinationLabel: input.destinationLabel,
                postalCode: input.saveAddress.postalCode || "",
                isDefault: existingCount === 0,
              },
            });
          }

          return order;
        });

        return mapOrderToDetail(created);
      } catch (error) {
        if (isUniqueConstraintError(error) && attempt < 2) {
          continue;
        }
        throw error;
      }
    }

    throw new Error("Failed to generate unique order number after retries.");
  }

  async updatePaymentSnapToken(orderId: string, snapToken: string): Promise<void> {
    await prisma.payment.update({
      where: { orderId },
      data: { snapToken },
    });
  }

  async findOrderDetailByNumber(orderNumber: string): Promise<OrderDetailRecord | null> {
    const normalized = orderNumber.trim().toUpperCase();
    if (!normalized) return null;

    const order = await prisma.order.findUnique({
      where: { orderNumber: normalized },
      include: ORDER_DETAIL_INCLUDE,
    });

    return order ? mapOrderToDetail(order) : null;
  }

  async submitPaymentProof(
    orderId: string,
    proofImageUrl: string
  ): Promise<OrderDetailRecord> {
    const updated = await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { orderId },
        data: {
          proofImageUrl,
          status: PAYMENT_STATUSES.WAITING_VERIFICATION,
          rejectionReason: null,
        },
      });

      return tx.order.update({
        where: { id: orderId },
        data: {
          status: ORDER_STATUSES.WAITING_VERIFICATION,
        },
        include: ORDER_DETAIL_INCLUDE,
      });
    });

    return mapOrderToDetail(updated);
  }

  async markMidtransPaidIdempotent(input: {
    orderId: string;
    channel?: string;
    externalId?: string;
    rawPayload: Record<string, unknown>;
    paidAt: Date;
  }): Promise<{ updated: boolean; currentStatus: OrderStatus }> {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id: input.orderId },
        include: { payment: true },
      });

      if (!existing) {
        return { updated: false, currentStatus: ORDER_STATUSES.CANCELLED };
      }

      if (existing.payment) {
        await tx.payment.update({
          where: { orderId: existing.id },
          data: {
            rawWebhookPayload: toInputJson(input.rawPayload),
          },
        });
      }

      if (
        existing.payment?.status === PAYMENT_STATUSES.PAID ||
        existing.status === ORDER_STATUSES.PROCESSING ||
        existing.status === ORDER_STATUSES.SHIPPED ||
        existing.status === ORDER_STATUSES.COMPLETED ||
        existing.status === ORDER_STATUSES.EXPIRED ||
        existing.status === ORDER_STATUSES.CANCELLED
      ) {
        return { updated: false, currentStatus: existing.status };
      }

      await tx.payment.update({
        where: { orderId: existing.id },
        data: {
          status: PAYMENT_STATUSES.PAID,
          channel: input.channel ?? existing.payment?.channel ?? null,
          externalId: input.externalId ?? existing.payment?.externalId ?? null,
          paidAt: input.paidAt,
          rawWebhookPayload: toInputJson(input.rawPayload),
        },
      });

      await tx.order.update({
        where: { id: existing.id },
        data: {
          status: ORDER_STATUSES.PROCESSING,
        },
      });

      return { updated: true, currentStatus: ORDER_STATUSES.PROCESSING };
    });
  }

  async saveRawWebhookPayload(
    orderId: string,
    rawPayload: Record<string, unknown>
  ): Promise<void> {
    await prisma.payment.updateMany({
      where: { orderId },
      data: {
        rawWebhookPayload: toInputJson(rawPayload),
      },
    });
  }

  async linkGuestOrdersByEmail(userId: string, email: string): Promise<number> {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      return 0;
    }

    const result = await prisma.order.updateMany({
      where: {
        userId: null,
        customerEmail: {
          equals: normalizedEmail,
          mode: "insensitive",
        },
      },
      data: { userId },
    });

    return result.count;
  }

  async listOrdersForCustomer(
    userId: string,
    email: string
  ): Promise<OrderSummaryRecord[]> {
    const normalizedEmail = email.trim().toLowerCase();

    const rows = await prisma.order.findMany({
      where: {
        OR: [
          { userId },
          ...(normalizedEmail
            ? [
                {
                  customerEmail: {
                    equals: normalizedEmail,
                    mode: "insensitive" as const,
                  },
                },
              ]
            : []),
        ],
      },
      include: {
        items: { select: { quantity: true } },
        payment: { select: { status: true, proofImageUrl: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return rows.map((row) => ({
      id: row.id,
      orderNumber: row.orderNumber,
      status: row.status,
      customerName: row.customerName,
      customerPhone: row.customerPhone,
      destinationLabel: row.destinationLabel,
      courierCode: row.courierCode,
      courierService: row.courierService,
      totalAmount: row.totalAmount,
      itemCount: row.items.reduce((sum, item) => sum + item.quantity, 0),
      trackingNumber: row.trackingNumber,
      paymentStatus: row.payment?.status ?? null,
      proofImageUrl: row.payment?.proofImageUrl ?? null,
      createdAt: row.createdAt.toISOString(),
      expiresAt: row.expiresAt.toISOString(),
    }));
  }

  async listAdminOrders(status?: OrderStatus): Promise<OrderSummaryRecord[]> {
    const rows = await prisma.order.findMany({
      where: status ? { status } : undefined,
      include: {
        items: { select: { quantity: true } },
        payment: { select: { status: true, proofImageUrl: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return rows.map((row) => ({
      id: row.id,
      orderNumber: row.orderNumber,
      status: row.status,
      customerName: row.customerName,
      customerPhone: row.customerPhone,
      destinationLabel: row.destinationLabel,
      courierCode: row.courierCode,
      courierService: row.courierService,
      totalAmount: row.totalAmount,
      itemCount: row.items.reduce((sum, item) => sum + item.quantity, 0),
      trackingNumber: row.trackingNumber,
      paymentStatus: row.payment?.status ?? null,
      proofImageUrl: row.payment?.proofImageUrl ?? null,
      createdAt: row.createdAt.toISOString(),
      expiresAt: row.expiresAt.toISOString(),
    }));
  }
}

export const orderRepository: OrderRepository = new PrismaOrderRepository();
