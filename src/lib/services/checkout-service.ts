import { getPaymentProvider } from "@/lib/adapters/payment";
import type { PaymentProvider } from "@/lib/adapters/payment/types";
import { PAYMENT_PROVIDERS, type PaymentProviderType } from "@/lib/constants";
import { normalizeIndonesianPhone } from "@/lib/domain/phone";
import { calculateOrderTotals, resolveVariantPrice } from "@/lib/domain/pricing";
import { calculateTotalWeightGram } from "@/lib/domain/shipping";
import { pickAvailableUniqueCode } from "@/lib/domain/unique-code";
import { InsufficientStockError, ValidationError } from "@/lib/errors";
import { notifyAdmin } from "@/lib/notifications";
import type { AdminNotificationPayload } from "@/lib/notifications/types";
import {
  expireStaleOrders,
  restoreOrderStockAtomic,
  type ExpireStaleOrdersOptions,
  type ExpireStaleOrdersResult,
} from "@/lib/orders/expire";
import {
  addressRepository,
  type AddressRepository,
  type SavedAddressDTO,
} from "@/lib/repositories/address-repository";
import {
  orderRepository,
  type CreateOrderItemSnapshotInput,
  type OrderRepository,
} from "@/lib/repositories/order-repository";
import {
  storeSettingsRepository,
  type StoreSettingsRepository,
} from "@/lib/repositories/store-settings-repository";
import {
  getShippingService,
  type ShippingRatesResponseDTO,
} from "@/lib/services/shipping-service";
import type { CreateOrderInput } from "@/lib/validations/checkout";

export interface CheckoutActor {
  id: string;
  name: string;
  email: string;
}

export interface CheckoutContextDTO {
  originLabel: string;
  manualTransferEnabled: boolean;
  midtransEnabled: boolean;
  paymentExpiryHours: number;
  uniqueCodeEnabled: boolean;
  returnPolicyText: string;
  user: CheckoutActor | null;
  savedAddresses: SavedAddressDTO[];
}

export interface CreatedOrderResultDTO {
  orderNumber: string;
  status: string;
  subtotal: number;
  shippingCost: number;
  uniqueCode: number;
  totalAmount: number;
  expiresAt: string;
  paymentProvider: PaymentProviderType;
  snapToken?: string;
  redirectUrl?: string;
}

export interface CheckoutServiceDeps {
  orderRepo: OrderRepository;
  storeSettingsRepo: StoreSettingsRepository;
  addressRepo: AddressRepository;
  getShippingRates: (input: {
    destinationSubdistrictId: string;
    weightGram: number;
    couriers?: string[];
  }) => Promise<ShippingRatesResponseDTO>;
  expireStaleOrders: (
    options?: ExpireStaleOrdersOptions
  ) => Promise<ExpireStaleOrdersResult>;
  restoreOrderStockAtomic: (
    orderId: string,
    targetStatus: "EXPIRED" | "CANCELLED"
  ) => Promise<boolean>;
  getPaymentProvider: (
    providerType: PaymentProviderType,
    options?: { midtransMode?: "SANDBOX" | "PRODUCTION" }
  ) => PaymentProvider;
  notifyAdmin: (payload: AdminNotificationPayload) => Promise<unknown>;
  now?: () => Date;
  randomFn?: () => number;
}

function consolidateItems(
  items: ReadonlyArray<{ variantId: string; quantity: number }>
): Array<{ variantId: string; quantity: number }> {
  const quantities = new Map<string, number>();
  for (const item of items) {
    const id = item.variantId.trim();
    if (!id) continue;
    quantities.set(id, (quantities.get(id) ?? 0) + item.quantity);
  }
  return [...quantities.entries()].map(([variantId, quantity]) => ({
    variantId,
    quantity,
  }));
}

export function createCheckoutService(deps: CheckoutServiceDeps) {
  const getNow = deps.now ?? (() => new Date());

  return {
    async getCheckoutContext(actor: CheckoutActor | null): Promise<CheckoutContextDTO> {
      const [settings, savedAddresses] = await Promise.all([
        deps.storeSettingsRepo.getSettings(),
        actor ? deps.addressRepo.listByUserId(actor.id) : Promise.resolve([]),
      ]);

      return {
        originLabel: settings.originLabel,
        manualTransferEnabled: settings.manualTransferEnabled,
        midtransEnabled: settings.midtransEnabled,
        paymentExpiryHours: settings.paymentExpiryHours,
        uniqueCodeEnabled: settings.uniqueCodeEnabled,
        returnPolicyText: settings.returnPolicyText,
        user: actor,
        savedAddresses,
      };
    },

    async createOrder(
      input: CreateOrderInput,
      actor: CheckoutActor | null
    ): Promise<CreatedOrderResultDTO> {
      const consolidatedItems = consolidateItems(input.items);
      if (consolidatedItems.length === 0) {
        throw new ValidationError("Keranjang belanja kosong.");
      }

      const normalizedPhone = normalizeIndonesianPhone(input.customerPhone);
      if (normalizedPhone.length < 10) {
        throw new ValidationError("Nomor WhatsApp tidak valid.");
      }

      const settings = await deps.storeSettingsRepo.getSettings();

      if (
        input.paymentMethod === PAYMENT_PROVIDERS.MANUAL &&
        !settings.manualTransferEnabled
      ) {
        throw new ValidationError("Metode Transfer Manual sedang tidak aktif.");
      }

      if (
        input.paymentMethod === PAYMENT_PROVIDERS.MIDTRANS &&
        !settings.midtransEnabled
      ) {
        throw new ValidationError("Metode pembayaran Midtrans sedang tidak aktif.");
      }

      // 1. Lazy Expiry Check: free any expired unpaid stock for these variants first
      const variantIds = consolidatedItems.map((item) => item.variantId);
      await deps.expireStaleOrders({ variantIds });

      // 2. Re-query authoritative variants & product prices/weights from DB
      const authoritativeVariants =
        await deps.orderRepo.findAuthoritativeVariants(variantIds);
      const variantMap = new Map(authoritativeVariants.map((v) => [v.id, v]));

      const itemSnapshots: CreateOrderItemSnapshotInput[] = [];
      for (const reqItem of consolidatedItems) {
        const variant = variantMap.get(reqItem.variantId);
        if (!variant || !variant.isActive || !variant.productIsActive) {
          throw new ValidationError(
            "Salah satu produk di keranjang sudah tidak tersedia. Silakan perbarui keranjang Anda."
          );
        }

        if (variant.stock < reqItem.quantity) {
          const variantLabel = variant.ageLabel
            ? `${variant.colorName} · ${variant.sizeLabel} (${variant.ageLabel})`
            : `${variant.colorName} · ${variant.sizeLabel}`;
          throw new InsufficientStockError(
            `Stok ${variant.productName} (${variantLabel}) tersisa ${variant.stock} pcs.`
          );
        }

        const unitPrice = resolveVariantPrice(
          variant.basePrice,
          variant.priceOverride
        );
        const variantLabelSnapshot = variant.ageLabel
          ? `${variant.colorName} · ${variant.sizeLabel} (${variant.ageLabel})`
          : `${variant.colorName} · ${variant.sizeLabel}`;

        itemSnapshots.push({
          variantId: variant.id,
          productNameSnapshot: variant.productName,
          variantLabelSnapshot,
          priceSnapshot: unitPrice,
          weightGramSnapshot: variant.weightGram,
          quantity: reqItem.quantity,
          imageUrlSnapshot: variant.imageUrl,
        });
      }

      // 3. Recompute total weight & verify authoritative shipping cost server-side
      const totalWeightGram = calculateTotalWeightGram(
        itemSnapshots.map((item) => ({
          weightGram: item.weightGramSnapshot,
          quantity: item.quantity,
        }))
      );

      const shippingRatesResult = await deps.getShippingRates({
        destinationSubdistrictId: input.destinationSubdistrictId,
        weightGram: totalWeightGram,
      });

      const requestedCourier = input.courierCode.trim().toLowerCase();
      const requestedService = input.courierService.trim().toLowerCase();
      const matchedRate = shippingRatesResult.rates.find(
        (rate) =>
          rate.courierCode.toLowerCase() === requestedCourier &&
          rate.service.toLowerCase() === requestedService
      );

      if (!matchedRate) {
        throw new ValidationError(
          "Layanan kurir yang dipilih tidak tersedia untuk tujuan ini. Silakan hitung ulang ongkir."
        );
      }

      // 4. Compute unique code (Manual only) & authoritative totals
      const now = getNow();
      let uniqueCode = 0;
      if (
        input.paymentMethod === PAYMENT_PROVIDERS.MANUAL &&
        settings.uniqueCodeEnabled
      ) {
        const usedCodes = await deps.orderRepo.getActivePendingUniqueCodes(now);
        uniqueCode = pickAvailableUniqueCode(usedCodes, deps.randomFn);
      }

      const totals = calculateOrderTotals({
        items: itemSnapshots.map((item) => ({
          unitPrice: item.priceSnapshot,
          quantity: item.quantity,
        })),
        shippingCost: matchedRate.cost,
        uniqueCode,
      });

      const bankAccounts =
        input.paymentMethod === PAYMENT_PROVIDERS.MANUAL
          ? await deps.storeSettingsRepo.getActiveBankAccounts()
          : [];

      const expiresAt = new Date(
        now.getTime() + settings.paymentExpiryHours * 60 * 60 * 1000
      );

      const customerEmail =
        input.customerEmail?.trim().toLowerCase() || actor?.email?.toLowerCase() || null;

      // 5. Create order & deduct stock atomically inside DB transaction
      const createdOrder = await deps.orderRepo.createOrderAtomic({
        userId: actor?.id ?? null,
        customerName: input.customerName.trim(),
        customerPhone: normalizedPhone,
        customerEmail,
        shippingAddress: input.shippingAddress.trim(),
        destinationSubdistrictId: input.destinationSubdistrictId.trim(),
        destinationLabel: input.destinationLabel.trim(),
        courierCode: matchedRate.courierCode,
        courierService: matchedRate.service,
        shippingCost: totals.shippingCost,
        subtotal: totals.subtotal,
        uniqueCode: totals.uniqueCode,
        totalAmount: totals.totalAmount,
        notes: input.notes?.trim() || null,
        expiresAt,
        paymentProvider: input.paymentMethod,
        bankAccountSnapshot: bankAccounts,
        items: itemSnapshots,
        saveAddress:
          actor && input.saveAddress
            ? {
                label: input.addressLabel?.trim() || "Alamat Pengiriman",
                postalCode: input.postalCode?.trim() || "",
              }
            : undefined,
        now,
      });

      // 6. Execute payment adapter (Manual instruction or Midtrans Snap token)
      const paymentProvider = deps.getPaymentProvider(input.paymentMethod, {
        midtransMode: settings.midtransMode,
      });

      let snapToken: string | undefined;
      let redirectUrl: string | undefined;

      try {
        const paymentResult = await paymentProvider.createPayment({
          orderId: createdOrder.id,
          orderNumber: createdOrder.orderNumber,
          customerName: createdOrder.customerName,
          customerPhone: createdOrder.customerPhone,
          customerEmail: createdOrder.customerEmail,
          subtotal: createdOrder.subtotal,
          shippingCost: createdOrder.shippingCost,
          uniqueCode: createdOrder.uniqueCode,
          totalAmount: createdOrder.totalAmount,
          items: itemSnapshots.map((item) => ({
            id: item.variantId,
            name: `${item.productNameSnapshot} (${item.variantLabelSnapshot})`,
            price: item.priceSnapshot,
            quantity: item.quantity,
          })),
          bankAccounts,
          storeName: settings.storeName,
          whatsappNumber: settings.whatsappNumber,
        });

        if (paymentResult.snapToken) {
          snapToken = paymentResult.snapToken;
          redirectUrl = paymentResult.redirectUrl;
          await deps.orderRepo.updatePaymentSnapToken(
            createdOrder.id,
            paymentResult.snapToken
          );
        }
      } catch (error) {
        // Roll back reserved stock if external payment gateway creation fails
        await deps.restoreOrderStockAtomic(createdOrder.id, "CANCELLED");
        throw error;
      }

      // 7. Notify Admin (non-blocking — failures must not abort customer checkout)
      const totalQty = itemSnapshots.reduce((sum, item) => sum + item.quantity, 0);
      try {
        await deps.notifyAdmin({
          event: "ORDER_CREATED",
          storeName: settings.storeName,
          orderNumber: createdOrder.orderNumber,
          customerName: createdOrder.customerName,
          customerPhone: createdOrder.customerPhone,
          totalAmount: createdOrder.totalAmount,
          itemCount: totalQty,
          courierLabel: `${matchedRate.courierCode.toUpperCase()} ${matchedRate.service}`,
          notificationEmail: settings.notificationEmail,
          telegramChatId: settings.telegramChatId,
        });
      } catch (notifyError) {
        console.warn("[CHECKOUT_NOTIFY] Admin notification failed:", notifyError);
      }

      return {
        orderNumber: createdOrder.orderNumber,
        status: createdOrder.status,
        subtotal: createdOrder.subtotal,
        shippingCost: createdOrder.shippingCost,
        uniqueCode: createdOrder.uniqueCode,
        totalAmount: createdOrder.totalAmount,
        expiresAt: createdOrder.expiresAt,
        paymentProvider: input.paymentMethod,
        snapToken,
        redirectUrl,
      };
    },
  };
}

export function getCheckoutService() {
  const shippingService = getShippingService();
  return createCheckoutService({
    orderRepo: orderRepository,
    storeSettingsRepo: storeSettingsRepository,
    addressRepo: addressRepository,
    getShippingRates: (input) => shippingService.getRates(input),
    expireStaleOrders,
    restoreOrderStockAtomic,
    getPaymentProvider,
    notifyAdmin,
  });
}
