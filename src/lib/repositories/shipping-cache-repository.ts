import type { Prisma } from "@prisma/client";
import { DEFAULT_ACTIVE_COURIERS } from "@/lib/constants";
import { prisma } from "@/lib/db";
import type { ShippingArea, ShippingRate } from "@/lib/adapters/shipping/types";

export interface StoreShippingSettings {
  originSubdistrictId: string;
  originLabel: string;
  activeCouriers: string[];
}

export interface ShippingCacheRepository {
  getAreaSearchCache(queryKey: string, now?: Date): Promise<ShippingArea[] | null>;
  setAreaSearchCache(
    queryKey: string,
    results: ShippingArea[],
    expiresAt: Date
  ): Promise<void>;
  getShippingRatesCache(cacheKey: string, now?: Date): Promise<ShippingRate[] | null>;
  setShippingRatesCache(
    cacheKey: string,
    rates: ShippingRate[],
    expiresAt: Date
  ): Promise<void>;
  getStoreShippingSettings(): Promise<StoreShippingSettings>;
}

function parseStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) {
    return [...DEFAULT_ACTIVE_COURIERS];
  }
  const values = raw
    .filter((entry): entry is string => typeof entry === "string")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

  return values.length > 0 ? values : [...DEFAULT_ACTIVE_COURIERS];
}

function toInputJson(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

export class PrismaShippingCacheRepository implements ShippingCacheRepository {
  async getAreaSearchCache(
    queryKey: string,
    now: Date = new Date()
  ): Promise<ShippingArea[] | null> {
    const record = await prisma.areaSearchCache.findUnique({
      where: { queryKey },
    });

    if (!record || record.expiresAt <= now) {
      return null;
    }

    return Array.isArray(record.resultsJson)
      ? (record.resultsJson as unknown as ShippingArea[])
      : null;
  }

  async setAreaSearchCache(
    queryKey: string,
    results: ShippingArea[],
    expiresAt: Date
  ): Promise<void> {
    await prisma.areaSearchCache.upsert({
      where: { queryKey },
      update: {
        resultsJson: toInputJson(results),
        expiresAt,
      },
      create: {
        queryKey,
        resultsJson: toInputJson(results),
        expiresAt,
      },
    });
  }

  async getShippingRatesCache(
    cacheKey: string,
    now: Date = new Date()
  ): Promise<ShippingRate[] | null> {
    const record = await prisma.shippingCache.findUnique({
      where: { cacheKey },
    });

    if (!record || record.expiresAt <= now) {
      return null;
    }

    return Array.isArray(record.ratesJson)
      ? (record.ratesJson as unknown as ShippingRate[])
      : null;
  }

  async setShippingRatesCache(
    cacheKey: string,
    rates: ShippingRate[],
    expiresAt: Date
  ): Promise<void> {
    await prisma.shippingCache.upsert({
      where: { cacheKey },
      update: {
        ratesJson: toInputJson(rates),
        expiresAt,
      },
      create: {
        cacheKey,
        ratesJson: toInputJson(rates),
        expiresAt,
      },
    });
  }

  async getStoreShippingSettings(): Promise<StoreShippingSettings> {
    const setting = await prisma.storeSetting.findUnique({
      where: { id: "default" },
      select: {
        originSubdistrictId: true,
        originLabel: true,
        activeCouriersJson: true,
      },
    });

    const envOrigin = process.env.SHIPPING_ORIGIN_SUBDISTRICT_ID?.trim() ?? "";
    const originSubdistrictId = setting?.originSubdistrictId?.trim() || envOrigin;

    return {
      originSubdistrictId,
      originLabel: setting?.originLabel?.trim() || "Bekasi",
      activeCouriers: parseStringArray(setting?.activeCouriersJson),
    };
  }
}

export const shippingCacheRepository: ShippingCacheRepository =
  new PrismaShippingCacheRepository();
