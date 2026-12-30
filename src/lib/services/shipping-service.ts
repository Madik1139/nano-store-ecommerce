import { getShippingProvider } from "@/lib/adapters/shipping";
import type {
  ShippingArea,
  ShippingProvider,
  ShippingRate,
} from "@/lib/adapters/shipping/types";
import { SHIPPING_CACHE_TTL_MS, STORE_DEFAULTS } from "@/lib/constants";
import { buildShippingCacheKey } from "@/lib/domain/shipping";
import { ValidationError } from "@/lib/errors";
import {
  shippingCacheRepository,
  type ShippingCacheRepository,
} from "@/lib/repositories/shipping-cache-repository";

export interface ShippingSearchResponseDTO {
  query: string;
  areas: ShippingArea[];
  cached: boolean;
}

export interface ShippingRatesResponseDTO {
  originLabel: string;
  destinationSubdistrictId: string;
  weightGram: number;
  rates: ShippingRate[];
  cached: boolean;
}

export interface ShippingServiceDeps {
  cacheRepo: ShippingCacheRepository;
  provider: ShippingProvider;
  now?: () => Date;
}

export function createShippingService(deps: ShippingServiceDeps) {
  const getNow = deps.now ?? (() => new Date());

  return {
    async searchAreas(rawQuery: string): Promise<ShippingSearchResponseDTO> {
      const queryKey = rawQuery.trim().toLowerCase();
      if (queryKey.length < 3) {
        throw new ValidationError(
          "Ketik minimal 3 karakter untuk mencari kecamatan atau kota."
        );
      }

      const now = getNow();
      const cachedAreas = await deps.cacheRepo.getAreaSearchCache(queryKey, now);
      if (cachedAreas !== null) {
        return {
          query: queryKey,
          areas: cachedAreas,
          cached: true,
        };
      }

      const areas = await deps.provider.searchAreas(queryKey);
      const expiresAt = new Date(now.getTime() + SHIPPING_CACHE_TTL_MS.AREA_SEARCH_MS);
      await deps.cacheRepo.setAreaSearchCache(queryKey, areas, expiresAt);

      return {
        query: queryKey,
        areas,
        cached: false,
      };
    },

    async getRates(input: {
      destinationSubdistrictId: string;
      weightGram: number;
      couriers?: string[];
    }): Promise<ShippingRatesResponseDTO> {
      const destinationId = input.destinationSubdistrictId.trim();
      if (!destinationId) {
        throw new ValidationError("Tujuan pengiriman wajib dipilih.");
      }

      const settings = await deps.cacheRepo.getStoreShippingSettings();
      const safeWeight = Math.max(
        STORE_DEFAULTS.MIN_SHIPPING_WEIGHT_GRAM,
        Math.round(input.weightGram)
      );

      const requestedCouriers =
        input.couriers && input.couriers.length > 0
          ? input.couriers
              .map((c) => c.trim().toLowerCase())
              .filter((c) => settings.activeCouriers.includes(c))
          : settings.activeCouriers;

      const couriers =
        requestedCouriers.length > 0 ? requestedCouriers : settings.activeCouriers;

      const cacheKey = buildShippingCacheKey(
        settings.originSubdistrictId,
        destinationId,
        safeWeight,
        couriers
      );

      const now = getNow();
      const cachedRates = await deps.cacheRepo.getShippingRatesCache(cacheKey, now);
      if (cachedRates !== null) {
        return {
          originLabel: settings.originLabel,
          destinationSubdistrictId: destinationId,
          weightGram: safeWeight,
          rates: cachedRates,
          cached: true,
        };
      }

      const rates = await deps.provider.getRates({
        originSubdistrictId: settings.originSubdistrictId,
        destinationSubdistrictId: destinationId,
        weightGram: safeWeight,
        couriers,
      });

      const expiresAt = new Date(
        now.getTime() + SHIPPING_CACHE_TTL_MS.SHIPPING_RATES_MS
      );
      await deps.cacheRepo.setShippingRatesCache(cacheKey, rates, expiresAt);

      return {
        originLabel: settings.originLabel,
        destinationSubdistrictId: destinationId,
        weightGram: safeWeight,
        rates,
        cached: false,
      };
    },
  };
}

export function getShippingService() {
  return createShippingService({
    cacheRepo: shippingCacheRepository,
    provider: getShippingProvider(),
  });
}
