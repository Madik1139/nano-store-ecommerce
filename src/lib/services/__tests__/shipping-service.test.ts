import { describe, expect, it, vi } from "vitest";
import type {
  ShippingArea,
  ShippingProvider,
  ShippingRate,
} from "@/lib/adapters/shipping/types";
import type { ShippingCacheRepository } from "@/lib/repositories/shipping-cache-repository";
import { createShippingService } from "@/lib/services/shipping-service";

describe("shippingService DB caching", () => {
  it("hits RajaOngkir on cache miss and returns DB cache hit on 2nd search & rate call", async () => {
    const areaCache = new Map<string, ShippingArea[]>();
    const rateCache = new Map<string, ShippingRate[]>();

    const cacheRepo: ShippingCacheRepository = {
      getAreaSearchCache: vi.fn(async (key) => areaCache.get(key) ?? null),
      setAreaSearchCache: vi.fn(async (key, results) => {
        areaCache.set(key, results);
      }),
      getShippingRatesCache: vi.fn(async (key) => rateCache.get(key) ?? null),
      setShippingRatesCache: vi.fn(async (key, rates) => {
        rateCache.set(key, rates);
      }),
      getStoreShippingSettings: vi.fn(async () => ({
        originSubdistrictId: "501",
        originLabel: "Tambun, Bekasi",
        activeCouriers: ["jne", "jnt", "sicepat"],
      })),
    };

    const provider: ShippingProvider = {
      searchAreas: vi.fn(async () => [
        {
          id: "622",
          label: "Tambun Selatan, Bekasi",
          subdistrictName: "Tambun",
          districtName: "Tambun Selatan",
          cityName: "Bekasi",
          provinceName: "Jawa Barat",
          postalCode: "17510",
        },
      ]),
      getRates: vi.fn(async () => [
        {
          courierCode: "jne",
          courierName: "JNE",
          service: "REG",
          description: "Layanan Reguler",
          cost: 12000,
          etd: "1-2 hari",
        },
      ]),
    };

    const service = createShippingService({
      cacheRepo,
      provider,
      now: () => new Date("2026-12-30T10:00:00Z"),
    });

    // Area search 1st call -> miss -> calls provider
    const firstSearch = await service.searchAreas("  Tambun  ");
    expect(firstSearch.cached).toBe(false);
    expect(firstSearch.areas).toHaveLength(1);
    expect(provider.searchAreas).toHaveBeenCalledTimes(1);

    // Area search 2nd call -> DB cache HIT -> provider NOT called again
    const secondSearch = await service.searchAreas("TAMBUN");
    expect(secondSearch.cached).toBe(true);
    expect(secondSearch.areas).toHaveLength(1);
    expect(provider.searchAreas).toHaveBeenCalledTimes(1);

    // Rates 1st call -> miss -> calls provider
    const firstRates = await service.getRates({
      destinationSubdistrictId: "622",
      weightGram: 500,
    });
    expect(firstRates.cached).toBe(false);
    expect(firstRates.rates[0]?.cost).toBe(12000);
    expect(provider.getRates).toHaveBeenCalledTimes(1);

    // Rates 2nd call -> DB cache HIT -> provider NOT called again
    const secondRates = await service.getRates({
      destinationSubdistrictId: "622",
      weightGram: 500,
    });
    expect(secondRates.cached).toBe(true);
    expect(provider.getRates).toHaveBeenCalledTimes(1);
  });
});
