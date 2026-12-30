import { createHash, timingSafeEqual } from "crypto";
import { PAYMENT_PROVIDERS } from "@/lib/constants";
import {
  ExternalProviderError,
  InvalidSignatureError,
  ValidationError,
} from "@/lib/errors";
import type {
  CreatePaymentOrderContext,
  CreatePaymentResult,
  MidtransWebhookAction,
  ParsedPaymentWebhookEvent,
  PaymentProvider,
} from "@/lib/adapters/payment/types";

export type MidtransEnvironment = "SANDBOX" | "PRODUCTION";

export interface MidtransAdapterConfig {
  mode: MidtransEnvironment;
  serverKey: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

const SNAP_ENDPOINTS: Record<MidtransEnvironment, string> = {
  SANDBOX: "https://app.sandbox.midtrans.com/snap/v1/transactions",
  PRODUCTION: "https://app.midtrans.com/snap/v1/transactions",
};

const DEFAULT_TIMEOUT_MS = 10_000;

export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
  serverKey: string;
}): boolean {
  const { orderId, statusCode, grossAmount, signatureKey, serverKey } = params;
  if (!orderId || !statusCode || !grossAmount || !signatureKey || !serverKey) {
    return false;
  }

  const expectedHex = createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`, "utf8")
    .digest("hex");

  const actualHex = signatureKey.trim().toLowerCase();
  if (expectedHex.length !== actualHex.length) {
    return false;
  }

  return timingSafeEqual(
    Buffer.from(expectedHex, "utf8"),
    Buffer.from(actualHex, "utf8")
  );
}

export function classifyMidtransTransactionStatus(
  transactionStatus: string,
  fraudStatus?: string
): MidtransWebhookAction {
  const normalizedStatus = transactionStatus.trim().toLowerCase();
  const normalizedFraud = fraudStatus?.trim().toLowerCase();

  if (normalizedStatus === "settlement") {
    return "MARK_PAID";
  }

  if (normalizedStatus === "capture") {
    if (!normalizedFraud || normalizedFraud === "accept") {
      return "MARK_PAID";
    }
    if (normalizedFraud === "deny") {
      return "EXPIRE_AND_RESTORE";
    }
    return "IGNORE";
  }

  if (
    normalizedStatus === "expire" ||
    normalizedStatus === "cancel" ||
    normalizedStatus === "deny"
  ) {
    return "EXPIRE_AND_RESTORE";
  }

  return "IGNORE";
}

function asNonEmptyString(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

export class MidtransAdapter implements PaymentProvider {
  public readonly providerType = PAYMENT_PROVIDERS.MIDTRANS;
  private readonly mode: MidtransEnvironment;
  private readonly serverKey: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(config?: Partial<MidtransAdapterConfig>) {
    const rawMode = (config?.mode ?? process.env.MIDTRANS_MODE ?? "SANDBOX")
      .trim()
      .toUpperCase();
    this.mode = rawMode === "PRODUCTION" ? "PRODUCTION" : "SANDBOX";
    this.serverKey = (config?.serverKey ?? process.env.MIDTRANS_SERVER_KEY ?? "").trim();
    this.timeoutMs = config?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.fetchImpl = config?.fetchImpl ?? fetch;
  }

  private assertConfigured(): void {
    if (!this.serverKey) {
      throw new ExternalProviderError(
        "Pembayaran Midtrans belum dikonfigurasi pada toko ini.",
        "Missing MIDTRANS_SERVER_KEY"
      );
    }
  }

  async createPayment(
    context: CreatePaymentOrderContext
  ): Promise<CreatePaymentResult> {
    this.assertConfigured();

    const authHeader = `Basic ${Buffer.from(`${this.serverKey}:`, "utf8").toString("base64")}`;
    const itemDetails = [
      ...context.items.map((item) => ({
        id: item.id,
        name: item.name.slice(0, 50),
        price: item.price,
        quantity: item.quantity,
      })),
      ...(context.shippingCost > 0
        ? [
            {
              id: "SHIPPING",
              name: "Ongkos Kirim",
              price: context.shippingCost,
              quantity: 1,
            },
          ]
        : []),
    ];

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await this.fetchImpl(SNAP_ENDPOINTS[this.mode], {
        method: "POST",
        signal: controller.signal,
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          transaction_details: {
            order_id: context.orderNumber,
            gross_amount: context.totalAmount,
          },
          customer_details: {
            first_name: context.customerName,
            email: context.customerEmail || undefined,
            phone: context.customerPhone,
          },
          item_details: itemDetails,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        token?: unknown;
        redirect_url?: unknown;
        error_messages?: unknown;
      } | null;

      if (!response.ok || typeof data?.token !== "string" || !data.token) {
        throw new ExternalProviderError(
          "Gagal membuat transaksi pembayaran Midtrans. Silakan gunakan Transfer Manual atau coba lagi.",
          `Midtrans Snap error (${response.status}): ${JSON.stringify(data?.error_messages ?? data)}`
        );
      }

      return {
        provider: PAYMENT_PROVIDERS.MIDTRANS,
        status: "PENDING",
        uniqueCode: 0,
        amount: context.totalAmount,
        snapToken: data.token,
        redirectUrl:
          typeof data.redirect_url === "string" ? data.redirect_url : undefined,
      };
    } catch (error) {
      if (error instanceof ExternalProviderError) {
        throw error;
      }
      throw new ExternalProviderError(
        "Tidak dapat terhubung ke layanan Midtrans. Silakan coba lagi.",
        error instanceof Error ? error.message : String(error)
      );
    } finally {
      clearTimeout(timer);
    }
  }

  async parseAndVerifyWebhook(rawBody: string): Promise<ParsedPaymentWebhookEvent> {
    this.assertConfigured();

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      throw new ValidationError("Payload webhook Midtrans tidak valid.");
    }

    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      throw new ValidationError("Format webhook Midtrans tidak sesuai.");
    }

    const record = parsed as Record<string, unknown>;
    const orderNumber = asNonEmptyString(record.order_id);
    const statusCode = asNonEmptyString(record.status_code);
    const grossAmount = asNonEmptyString(record.gross_amount);
    const signatureKey = asNonEmptyString(record.signature_key);
    const transactionStatus = asNonEmptyString(record.transaction_status);
    const fraudStatus = asNonEmptyString(record.fraud_status) || undefined;
    const paymentType = asNonEmptyString(record.payment_type) || undefined;
    const externalId = asNonEmptyString(record.transaction_id) || undefined;

    if (!orderNumber || !statusCode || !grossAmount || !signatureKey || !transactionStatus) {
      throw new ValidationError("Field wajib webhook Midtrans tidak lengkap.");
    }

    const validSignature = verifyMidtransSignature({
      orderId: orderNumber,
      statusCode,
      grossAmount,
      signatureKey,
      serverKey: this.serverKey,
    });

    if (!validSignature) {
      throw new InvalidSignatureError(
        "Signature webhook Midtrans tidak valid.",
        `Invalid Midtrans signature for order ${orderNumber}`
      );
    }

    return {
      orderNumber,
      transactionStatus,
      fraudStatus,
      paymentType,
      externalId,
      grossAmount,
      action: classifyMidtransTransactionStatus(transactionStatus, fraudStatus),
      rawPayload: record,
    };
  }
}
