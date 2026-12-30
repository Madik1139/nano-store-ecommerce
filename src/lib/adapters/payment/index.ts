import { ManualTransferAdapter } from "@/lib/adapters/payment/manual";
import {
  MidtransAdapter,
  type MidtransEnvironment,
} from "@/lib/adapters/payment/midtrans";
import type { PaymentProvider } from "@/lib/adapters/payment/types";
import { PAYMENT_PROVIDERS, type PaymentProviderType } from "@/lib/constants";

export function getPaymentProvider(
  providerType: PaymentProviderType,
  options?: { midtransMode?: MidtransEnvironment }
): PaymentProvider {
  if (providerType === PAYMENT_PROVIDERS.MIDTRANS) {
    return new MidtransAdapter({
      mode: options?.midtransMode,
    });
  }
  return new ManualTransferAdapter();
}
