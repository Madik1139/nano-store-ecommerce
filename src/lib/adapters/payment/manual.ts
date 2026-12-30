import { PAYMENT_PROVIDERS, STORE_DEFAULTS } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/domain/phone";
import { formatIDR } from "@/lib/format";
import type {
  CreatePaymentOrderContext,
  CreatePaymentResult,
  PaymentProvider,
} from "@/lib/adapters/payment/types";

export function buildPaymentConfirmWhatsAppUrl(params: {
  whatsappNumber: string;
  storeName?: string;
  orderNumber: string;
  customerName: string;
  totalAmount: number;
}): string {
  const storeName = params.storeName?.trim() || STORE_DEFAULTS.STORE_NAME;
  const message = [
    `Halo Admin ${storeName}, saya ingin konfirmasi pembayaran pesanan:`,
    `No. Pesanan: ${params.orderNumber}`,
    `Nama: ${params.customerName}`,
    `Total Transfer: ${formatIDR(params.totalAmount)}`,
    "Terima kasih!",
  ].join("\n");

  return buildWhatsAppUrl(params.whatsappNumber, message);
}

export class ManualTransferAdapter implements PaymentProvider {
  public readonly providerType = PAYMENT_PROVIDERS.MANUAL;

  async createPayment(
    context: CreatePaymentOrderContext
  ): Promise<CreatePaymentResult> {
    const bankAccounts = context.bankAccounts ?? [];
    const whatsappConfirmUrl = context.whatsappNumber
      ? buildPaymentConfirmWhatsAppUrl({
          whatsappNumber: context.whatsappNumber,
          storeName: context.storeName,
          orderNumber: context.orderNumber,
          customerName: context.customerName,
          totalAmount: context.totalAmount,
        })
      : "";

    return {
      provider: PAYMENT_PROVIDERS.MANUAL,
      status: "PENDING",
      uniqueCode: context.uniqueCode,
      amount: context.totalAmount,
      instructions: {
        bankAccounts,
        whatsappConfirmUrl,
      },
    };
  }
}
