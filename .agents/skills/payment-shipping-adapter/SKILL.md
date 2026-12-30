---
name: payment-shipping-adapter
description: Implement pluggable PaymentAdapter (Manual Transfer + Midtrans ready slot) and ShippingAdapter (RajaOngkir V2 with DB caching) cleanly isolated from UI components.
---

# Skill: Payment & Shipping Adapters

Use this skill when building or modifying `src/lib/adapters/payment/`, `src/lib/adapters/shipping/`, `/api/shipping/*`, or `/api/webhooks/midtrans`.

## Clean Architecture Boundary (Mandatory)
- Adapters live strictly in the Infrastructure Layer (`src/lib/adapters/`) and implement typed interfaces (`PaymentProvider`, `ShippingProvider`).
- Only `src/lib/services/` may invoke adapters — NEVER import adapters or vendor SDKs in `src/components/`, `src/app/**/page.tsx`, or `src/lib/domain/`.
- Return clean domain DTOs (never leak raw RajaOngkir/Midtrans payload schemas to UI) and throw typed errors from `src/lib/errors.ts` (`ExternalProviderError`, `InvalidSignatureError`, `ValidationError`).

## 1. Payment Adapter (`src/lib/adapters/payment/`)

### Shared Interface (`types.ts`)
```ts
export interface CreatePaymentResult {
  provider: "MANUAL" | "MIDTRANS";
  status: "PENDING";
  uniqueCode: number;
  amount: number;
  instructions?: {
    bankAccounts: Array<{ bankName: string; accountNumber: string; accountHolder: string }>;
    whatsappConfirmUrl: string;
  };
  snapToken?: string;
  redirectUrl?: string;
}

export interface PaymentProvider {
  createPayment(orderId: string): Promise<CreatePaymentResult>;
  handleWebhook?(rawBody: string, headers: Headers): Promise<{ orderNumber: string; nextStatus: string }>;
}
```

### ManualTransferAdapter (`manual.ts`) — Active MVP
- Generates a collision-checked 3-digit `uniqueCode` (`101..499`) if `StoreSetting.uniqueCodeEnabled` is true (checking active `PENDING_PAYMENT` orders to avoid duplicate amounts).
- Snapshots active `BankAccount` records into `Payment.bankAccountSnapshot`.
- Builds a pre-filled WhatsApp confirmation URL containing Order Number, Customer Name, and Total Amount.

### MidtransAdapter (`midtrans.ts`) — Ready Slot
- Uses `MIDTRANS_MODE` (`SANDBOX` -> `https://app.sandbox.midtrans.com/snap/v1/transactions`, `PRODUCTION` -> `https://app.midtrans.com/snap/v1/transactions`).
- Authenticates with Basic Auth (`Base64(MIDTRANS_SERVER_KEY + ":")`).
- Webhook handler (`/api/webhooks/midtrans/route.ts`) MUST verify:
  - `expected = sha512(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY)`
  - Compare with `payload.signature_key` using `crypto.timingSafeEqual`.
  - **Idempotency Guard:** Ignore duplicate webhook retries gracefully if `Payment.status === "PAID"` or order is already in a terminal/later state (`SHIPPED`, `COMPLETED`, `EXPIRED`, `CANCELLED`).
  - Store `rawWebhookPayload` on `Payment`.
  - Map `settlement` / `capture` (with `fraud_status === "accept"`) -> `Order.status = PROCESSING`, `Payment.status = PAID`.
  - Map `expire` / `cancel` / `deny` -> call `restoreOrderStockAtomic(order.id, "EXPIRED")`.

## 2. Shipping Adapter (`src/lib/adapters/shipping/`)

### RajaOngkirV2Adapter (`rajaongkir.ts`)
- Base URL from `RAJAONGKIR_BASE_URL` with header `key: process.env.RAJAONGKIR_API_KEY`.
- **Mandatory DB Caching:**
  - `searchAreas(query)`: normalize query (`trim().toLowerCase()`), require length `>= 3`. Check `AreaSearchCache` where `expiresAt > now()`. On cache miss, call RajaOngkir V2 destination search endpoint, store results with 7-day TTL.
  - `getRates({ originId, destinationId, weightGram, couriers })`: round weight up to nearest 100g bucket or exact gram key (`origin:dest:weight:couriersSorted`). Check `ShippingCache` where `expiresAt > now()`. On cache miss, call RajaOngkir V2 domestic cost endpoint, store with 24-hour TTL.
- Gracefully handle API timeouts or quota exhaustion by returning a typed error so the UI prompts the user clearly without crashing checkout.
