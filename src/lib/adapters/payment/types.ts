import type { PaymentProviderType } from "@/lib/constants";

export interface BankAccountSnapshot {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface CreatePaymentOrderContext {
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  subtotal: number;
  shippingCost: number;
  uniqueCode: number;
  totalAmount: number;
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  bankAccounts?: BankAccountSnapshot[];
  storeName?: string;
  whatsappNumber?: string;
}

export interface CreatePaymentResult {
  provider: PaymentProviderType;
  status: "PENDING";
  uniqueCode: number;
  amount: number;
  instructions?: {
    bankAccounts: BankAccountSnapshot[];
    whatsappConfirmUrl: string;
  };
  snapToken?: string;
  redirectUrl?: string;
}

export type MidtransWebhookAction = "MARK_PAID" | "EXPIRE_AND_RESTORE" | "IGNORE";

export interface ParsedPaymentWebhookEvent {
  orderNumber: string;
  transactionStatus: string;
  fraudStatus?: string;
  paymentType?: string;
  externalId?: string;
  grossAmount: string;
  action: MidtransWebhookAction;
  rawPayload: Record<string, unknown>;
}

export interface PaymentProvider {
  readonly providerType: PaymentProviderType;
  createPayment(context: CreatePaymentOrderContext): Promise<CreatePaymentResult>;
  parseAndVerifyWebhook?(
    rawBody: string,
    headers?: Headers
  ): Promise<ParsedPaymentWebhookEvent>;
}
