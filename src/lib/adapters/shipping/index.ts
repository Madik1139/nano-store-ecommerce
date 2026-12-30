import { RajaOngkirV2Adapter } from "@/lib/adapters/shipping/rajaongkir";
import type { ShippingProvider } from "@/lib/adapters/shipping/types";

let cachedProvider: ShippingProvider | null = null;

export function getShippingProvider(): ShippingProvider {
  if (!cachedProvider) {
    cachedProvider = new RajaOngkirV2Adapter();
  }
  return cachedProvider;
}
