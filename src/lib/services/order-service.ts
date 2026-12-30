import { buildPaymentConfirmWhatsAppUrl } from "@/lib/adapters/payment/manual";
import { MidtransAdapter } from "@/lib/adapters/payment/midtrans";
import type { BankAccountSnapshot, PaymentProvider } from "@/lib/adapters/payment/types";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/constants";
import {
  maskIndonesianPhone,
  maskShippingAddress,
  normalizeIndonesianPhone,
} from "@/lib/domain/phone";
import {
  isTrustedStorageImageUrl,
  type TrustedStorageConfig,
} from "@/lib/domain/upload-validation";
import {
  InvalidOrderTransitionError,
  NotFoundError,
  OrderExpiredError,
  ValidationError,
} from "@/lib/errors";
import { notifyAdmin } from "@/lib/notifications";
import type { AdminNotificationPayload } from "@/lib/notifications/types";
import {
  expireStaleOrders,
  restoreOrderStockAtomic,
  type ExpireStaleOrdersOptions,
  type ExpireStaleOrdersResult,
} from "@/lib/orders/expire";
import {
  orderRepository,
  type OrderDetailRecord,
  type OrderItemDTO,
  type OrderPaymentDTO,
  type OrderRepository,
} from "@/lib/repositories/order-repository";
import {
  storeSettingsRepository,
  type StoreSettingsRepository,
} from "@/lib/repositories/store-settings-repository";

export const TRACK_ORDER_NOT_FOUND_MESSAGE =
  "Pesanan tidak ditemukan. Pastikan nomor pesanan dan nomor WhatsApp yang dimasukkan sudah sesuai.";

export interface OrderPaymentPageDTO extends OrderDetailRecord {
  storeName: string;
  whatsappNumber: string;
  whatsappConfirmUrl: string;
  returnPolicyText: string;
  bankAccounts: BankAccountSnapshot[];
}

export interface TrackOrderResultDTO {
  orderNumber: string;
  status: OrderStatus;
  customerName: string;
  destinationLabel: string;
  courierCode: string;
  courierService: string;
  shippingCost: number;
  subtotal: number;
  uniqueCode: number;
  totalAmount: number;
  trackingNumber: string | null;
  expiresAt: string;
  createdAt: string;
  items: OrderItemDTO[];
  payment: Pick<
    OrderPaymentDTO,
    "provider" | "status" | "proofImageUrl" | "rejectionReason" | "paidAt"
  > | null;
}

export interface MidtransWebhookHandlingResult {
  orderNumber: string;
  action: "MARKED_PAID" | "EXPIRED_AND_RESTORED" | "IGNORED";
}

export interface OrderServiceDeps {
  orderRepo: OrderRepository;
  storeSettingsRepo: StoreSettingsRepository;
  expireStaleOrders: (
    options?: ExpireStaleOrdersOptions
  ) => Promise<ExpireStaleOrdersResult>;
  restoreOrderStockAtomic: (
    orderId: string,
    targetStatus: "EXPIRED" | "CANCELLED"
  ) => Promise<boolean>;
  midtransProvider: Pick<PaymentProvider, "parseAndVerifyWebhook">;
  notifyAdmin: (payload: AdminNotificationPayload) => Promise<unknown>;
  trustedStorageConfig?: TrustedStorageConfig;
  now?: () => Date;
}

function toPublicOrderPaymentDTO(
  order: OrderDetailRecord,
  extras: {
    storeName: string;
    whatsappNumber: string;
    whatsappConfirmUrl: string;
    returnPolicyText: string;
    bankAccounts: BankAccountSnapshot[];
  }
): OrderPaymentPageDTO {
  return {
    ...order,
    customerPhone: maskIndonesianPhone(order.customerPhone),
    customerEmail: null,
    shippingAddress: maskShippingAddress(order.shippingAddress),
    ...extras,
  };
}

export function createOrderService(deps: OrderServiceDeps) {
  const getNow = deps.now ?? (() => new Date());

  return {
    async getOrderPaymentDetail(
      orderNumber: string
    ): Promise<OrderPaymentPageDTO | null> {
      const normalizedCode = orderNumber.trim().toUpperCase();
      if (!normalizedCode) {
        return null;
      }

      // Lazy Expiry Check before rendering payment page
      await deps.expireStaleOrders({ orderNumber: normalizedCode });

      const [order, settings] = await Promise.all([
        deps.orderRepo.findOrderDetailByNumber(normalizedCode),
        deps.storeSettingsRepo.getSettings(),
      ]);

      if (!order) {
        return null;
      }

      const bankAccounts =
        order.payment && order.payment.bankAccounts.length > 0
          ? order.payment.bankAccounts
          : await deps.storeSettingsRepo.getActiveBankAccounts();

      const whatsappConfirmUrl = settings.whatsappNumber
        ? buildPaymentConfirmWhatsAppUrl({
            whatsappNumber: settings.whatsappNumber,
            storeName: settings.storeName,
            orderNumber: order.orderNumber,
            customerName: order.customerName,
            totalAmount: order.totalAmount,
          })
        : "";

      return toPublicOrderPaymentDTO(order, {
        storeName: settings.storeName,
        whatsappNumber: settings.whatsappNumber,
        whatsappConfirmUrl,
        returnPolicyText: settings.returnPolicyText,
        bankAccounts,
      });
    },

    async submitPaymentProof(input: {
      orderNumber: string;
      proofImageUrl: string;
    }): Promise<OrderPaymentPageDTO> {
      const normalizedCode = input.orderNumber.trim().toUpperCase();
      const proofUrl = input.proofImageUrl.trim();
      const storageConfig = deps.trustedStorageConfig ?? {
        cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME,
        r2PublicUrl: process.env.R2_PUBLIC_URL,
      };

      if (!isTrustedStorageImageUrl(proofUrl, storageConfig)) {
        throw new ValidationError(
          "URL bukti transfer harus berasal dari penyimpanan resmi toko."
        );
      }

      // Run lazy expiry check so expired orders cannot accept late proof uploads
      await deps.expireStaleOrders({ orderNumber: normalizedCode });

      const existing = await deps.orderRepo.findOrderDetailByNumber(normalizedCode);
      if (!existing) {
        throw new NotFoundError("Pesanan tidak ditemukan.");
      }

      if (existing.status === ORDER_STATUSES.EXPIRED) {
        throw new OrderExpiredError(
          "Batas waktu pembayaran pesanan ini telah berakhir. Silakan buat pesanan baru."
        );
      }

      if (
        existing.status !== ORDER_STATUSES.PENDING_PAYMENT &&
        existing.status !== ORDER_STATUSES.WAITING_VERIFICATION
      ) {
        throw new InvalidOrderTransitionError(
          existing.status,
          ORDER_STATUSES.WAITING_VERIFICATION,
          "Bukti transfer hanya dapat diunggah untuk pesanan yang menunggu pembayaran."
        );
      }

      const updated = await deps.orderRepo.submitPaymentProof(
        existing.id,
        proofUrl
      );
      const settings = await deps.storeSettingsRepo.getSettings();

      try {
        await deps.notifyAdmin({
          event: "PAYMENT_PROOF_UPLOADED",
          storeName: settings.storeName,
          orderNumber: updated.orderNumber,
          customerName: updated.customerName,
          customerPhone: updated.customerPhone,
          totalAmount: updated.totalAmount,
          proofImageUrl: proofUrl,
          notificationEmail: settings.notificationEmail,
          telegramChatId: settings.telegramChatId,
        });
      } catch (notifyError) {
        console.warn("[PAYMENT_PROOF_NOTIFY] Admin notification failed:", notifyError);
      }

      const bankAccounts =
        updated.payment && updated.payment.bankAccounts.length > 0
          ? updated.payment.bankAccounts
          : await deps.storeSettingsRepo.getActiveBankAccounts();

      const whatsappConfirmUrl = settings.whatsappNumber
        ? buildPaymentConfirmWhatsAppUrl({
            whatsappNumber: settings.whatsappNumber,
            storeName: settings.storeName,
            orderNumber: updated.orderNumber,
            customerName: updated.customerName,
            totalAmount: updated.totalAmount,
          })
        : "";

      return toPublicOrderPaymentDTO(updated, {
        storeName: settings.storeName,
        whatsappNumber: settings.whatsappNumber,
        whatsappConfirmUrl,
        returnPolicyText: settings.returnPolicyText,
        bankAccounts,
      });
    },

    async trackOrder(input: {
      orderNumber: string;
      customerPhone: string;
    }): Promise<TrackOrderResultDTO> {
      const normalizedCode = input.orderNumber.trim().toUpperCase();
      const normalizedPhone = normalizeIndonesianPhone(input.customerPhone);

      if (!normalizedCode || normalizedPhone.length < 10) {
        throw new NotFoundError(TRACK_ORDER_NOT_FOUND_MESSAGE);
      }

      await deps.expireStaleOrders({ orderNumber: normalizedCode });

      const order = await deps.orderRepo.findOrderDetailByNumber(normalizedCode);

      // Identical generic message on missing order OR phone mismatch (anti-enumeration)
      if (
        !order ||
        normalizeIndonesianPhone(order.customerPhone) !== normalizedPhone
      ) {
        throw new NotFoundError(TRACK_ORDER_NOT_FOUND_MESSAGE);
      }

      return {
        orderNumber: order.orderNumber,
        status: order.status,
        customerName: order.customerName,
        destinationLabel: order.destinationLabel,
        courierCode: order.courierCode,
        courierService: order.courierService,
        shippingCost: order.shippingCost,
        subtotal: order.subtotal,
        uniqueCode: order.uniqueCode,
        totalAmount: order.totalAmount,
        trackingNumber: order.trackingNumber,
        expiresAt: order.expiresAt,
        createdAt: order.createdAt,
        items: order.items,
        payment: order.payment
          ? {
              provider: order.payment.provider,
              status: order.payment.status,
              proofImageUrl: order.payment.proofImageUrl,
              rejectionReason: order.payment.rejectionReason,
              paidAt: order.payment.paidAt,
            }
          : null,
      };
    },

    async handleMidtransWebhook(
      rawBody: string,
      headers?: Headers
    ): Promise<MidtransWebhookHandlingResult> {
      if (!deps.midtransProvider.parseAndVerifyWebhook) {
        throw new Error("Midtrans webhook parser is not configured.");
      }

      const event = await deps.midtransProvider.parseAndVerifyWebhook(rawBody, headers);
      const order = await deps.orderRepo.findOrderDetailByNumber(event.orderNumber);

      if (!order) {
        throw new NotFoundError("Pesanan tidak ditemukan.");
      }

      if (event.action === "MARK_PAID") {
        const paidGrossAmount = Number(event.grossAmount);
        if (
          !Number.isFinite(paidGrossAmount) ||
          Math.round(paidGrossAmount) !== order.totalAmount
        ) {
          await deps.orderRepo.saveRawWebhookPayload(order.id, event.rawPayload);
          throw new ValidationError(
            "Nominal pembayaran Midtrans tidak sesuai dengan total pesanan.",
            `Midtrans gross_amount mismatch for ${order.orderNumber}: got ${event.grossAmount}, expected ${order.totalAmount}`
          );
        }

        const result = await deps.orderRepo.markMidtransPaidIdempotent({
          orderId: order.id,
          channel: event.paymentType,
          externalId: event.externalId,
          rawPayload: event.rawPayload,
          paidAt: getNow(),
        });

        return {
          orderNumber: order.orderNumber,
          action: result.updated ? "MARKED_PAID" : "IGNORED",
        };
      }

      if (event.action === "EXPIRE_AND_RESTORE") {
        await deps.orderRepo.saveRawWebhookPayload(order.id, event.rawPayload);
        const restored = await deps.restoreOrderStockAtomic(
          order.id,
          ORDER_STATUSES.EXPIRED
        );
        return {
          orderNumber: order.orderNumber,
          action: restored ? "EXPIRED_AND_RESTORED" : "IGNORED",
        };
      }

      await deps.orderRepo.saveRawWebhookPayload(order.id, event.rawPayload);
      return {
        orderNumber: order.orderNumber,
        action: "IGNORED",
      };
    },
  };
}

export function getOrderService() {
  return createOrderService({
    orderRepo: orderRepository,
    storeSettingsRepo: storeSettingsRepository,
    expireStaleOrders,
    restoreOrderStockAtomic,
    midtransProvider: new MidtransAdapter(),
    notifyAdmin,
  });
}
