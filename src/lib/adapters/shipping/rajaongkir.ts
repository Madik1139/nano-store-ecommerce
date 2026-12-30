import { ExternalProviderError, ValidationError } from "@/lib/errors";
import type {
  GetShippingRatesInput,
  ShippingArea,
  ShippingProvider,
  ShippingRate,
} from "@/lib/adapters/shipping/types";

export interface RajaOngkirV2Config {
  apiKey: string;
  baseUrl: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

interface RawDestinationItem {
  id?: string | number;
  label?: string;
  subdistrict_name?: string;
  district_name?: string;
  city_name?: string;
  province_name?: string;
  zip_code?: string | number;
}

interface RawFlatRateItem {
  name?: string;
  code?: string;
  service?: string;
  description?: string;
  cost?: number;
  etd?: string;
}

interface RawNestedCourierItem {
  code?: string;
  name?: string;
  costs?: Array<{
    service?: string;
    description?: string;
    cost?: Array<{
      value?: number;
      etd?: string;
    }>;
  }>;
}

const DEFAULT_BASE_URL = "https://rajaongkir.komerce.id/api/v1";
const DEFAULT_TIMEOUT_MS = 10_000;

function asString(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

function buildAreaLabel(item: {
  label: string;
  subdistrictName: string;
  districtName: string;
  cityName: string;
  provinceName: string;
  postalCode: string;
}): string {
  if (item.label) {
    return item.label;
  }

  const parts = [
    item.subdistrictName,
    item.districtName,
    item.cityName,
    item.provinceName,
  ].filter(Boolean);

  const base = parts.join(", ");
  return item.postalCode ? `${base} (${item.postalCode})` : base;
}

export function normalizeRajaOngkirAreas(payload: unknown): ShippingArea[] {
  const data =
    typeof payload === "object" && payload !== null && "data" in payload
      ? (payload as { data?: unknown }).data
      : payload;

  if (!Array.isArray(data)) {
    return [];
  }

  const areas: ShippingArea[] = [];
  for (const raw of data) {
    if (typeof raw !== "object" || raw === null) continue;
    const item = raw as RawDestinationItem;
    const id = asString(item.id);
    if (!id) continue;

    const subdistrictName = asString(item.subdistrict_name);
    const districtName = asString(item.district_name);
    const cityName = asString(item.city_name);
    const provinceName = asString(item.province_name);
    const postalCode = asString(item.zip_code);
    const label = buildAreaLabel({
      label: asString(item.label),
      subdistrictName,
      districtName,
      cityName,
      provinceName,
      postalCode,
    });

    if (!label) continue;

    areas.push({
      id,
      label,
      subdistrictName,
      districtName,
      cityName,
      provinceName,
      postalCode,
    });
  }

  return areas;
}

export function normalizeRajaOngkirRates(payload: unknown): ShippingRate[] {
  const data =
    typeof payload === "object" && payload !== null && "data" in payload
      ? (payload as { data?: unknown }).data
      : payload;

  if (!Array.isArray(data)) {
    return [];
  }

  const rates: ShippingRate[] = [];

  for (const raw of data) {
    if (typeof raw !== "object" || raw === null) continue;

    // Nested legacy/proxy shape: { code, name, costs: [{ service, description, cost: [{ value, etd }] }] }
    if ("costs" in raw && Array.isArray((raw as RawNestedCourierItem).costs)) {
      const courier = raw as RawNestedCourierItem;
      const courierCode = asString(courier.code).toLowerCase();
      const courierName = asString(courier.name) || courierCode.toUpperCase();

      for (const entry of courier.costs ?? []) {
        const service = asString(entry.service);
        const firstCost = entry.cost?.[0];
        const costValue =
          typeof firstCost?.value === "number" && Number.isFinite(firstCost.value)
            ? Math.round(firstCost.value)
            : -1;
        if (!courierCode || !service || costValue < 0) continue;

        rates.push({
          courierCode,
          courierName,
          service,
          description: asString(entry.description) || service,
          cost: costValue,
          etd: asString(firstCost?.etd),
        });
      }
      continue;
    }

    // Standard Komerce RajaOngkir V2 flat shape
    const item = raw as RawFlatRateItem;
    const courierCode = asString(item.code).toLowerCase();
    const courierName = asString(item.name) || courierCode.toUpperCase();
    const service = asString(item.service);
    const cost =
      typeof item.cost === "number" && Number.isFinite(item.cost)
        ? Math.round(item.cost)
        : -1;

    if (!courierCode || !service || cost < 0) continue;

    rates.push({
      courierCode,
      courierName,
      service,
      description: asString(item.description) || service,
      cost,
      etd: asString(item.etd),
    });
  }

  return rates.sort((a, b) => a.cost - b.cost);
}

export class RajaOngkirV2Adapter implements ShippingProvider {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(config?: Partial<RajaOngkirV2Config>) {
    this.apiKey = (config?.apiKey ?? process.env.RAJAONGKIR_API_KEY ?? "").trim();
    this.baseUrl = (
      config?.baseUrl ??
      process.env.RAJAONGKIR_BASE_URL ??
      DEFAULT_BASE_URL
    )
      .trim()
      .replace(/\/+$/, "");
    this.timeoutMs = config?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.fetchImpl = config?.fetchImpl ?? fetch;
  }

  private assertConfigured(): void {
    if (!this.apiKey) {
      throw new ExternalProviderError(
        "Layanan cek ongkir belum dikonfigurasi. Silakan hubungi admin NANO STORE.",
        "Missing RAJAONGKIR_API_KEY"
      );
    }
  }

  private async requestJson(url: string, init: RequestInit): Promise<unknown> {
    this.assertConfigured();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await this.fetchImpl(url, {
        ...init,
        signal: controller.signal,
        headers: {
          key: this.apiKey,
          Accept: "application/json",
          ...(init.headers ?? {}),
        },
      });

      const text = await response.text();
      let parsed: unknown = null;
      if (text) {
        try {
          parsed = JSON.parse(text);
        } catch {
          parsed = null;
        }
      }

      if (!response.ok) {
        const metaMessage =
          typeof parsed === "object" &&
          parsed !== null &&
          "meta" in parsed &&
          typeof (parsed as { meta?: { message?: unknown } }).meta?.message === "string"
            ? (parsed as { meta: { message: string } }).meta.message
            : `HTTP ${response.status}`;

        if (response.status === 429) {
          throw new ExternalProviderError(
            "Kuota pencarian ongkir sedang penuh. Silakan coba lagi beberapa menit lagi.",
            `RajaOngkir V2 rate limited: ${metaMessage}`
          );
        }

        throw new ExternalProviderError(
          "Layanan ongkos kirim sedang mengalami kendala. Silakan coba beberapa saat lagi.",
          `RajaOngkir V2 error (${response.status}): ${metaMessage}`
        );
      }

      return parsed;
    } catch (error) {
      if (error instanceof ExternalProviderError) {
        throw error;
      }

      if (error instanceof Error && error.name === "AbortError") {
        throw new ExternalProviderError(
          "Waktu tunggu layanan ongkos kirim habis. Silakan coba kembali.",
          `RajaOngkir V2 request timed out after ${this.timeoutMs}ms`
        );
      }

      throw new ExternalProviderError(
        "Tidak dapat terhubung ke layanan ongkos kirim. Silakan coba kembali.",
        error instanceof Error ? error.message : String(error)
      );
    } finally {
      clearTimeout(timer);
    }
  }

  async searchAreas(query: string): Promise<ShippingArea[]> {
    const normalized = query.trim();
    if (normalized.length < 3) {
      throw new ValidationError(
        "Ketik minimal 3 karakter untuk mencari kecamatan atau kota."
      );
    }

    const params = new URLSearchParams({
      search: normalized,
      limit: "10",
      offset: "0",
    });

    const url = `${this.baseUrl}/destination/domestic-destination?${params.toString()}`;
    const payload = await this.requestJson(url, { method: "GET" });
    return normalizeRajaOngkirAreas(payload);
  }

  async getRates(input: GetShippingRatesInput): Promise<ShippingRate[]> {
    const origin = input.originSubdistrictId.trim();
    const destination = input.destinationSubdistrictId.trim();
    const couriers = [...new Set(input.couriers.map((c) => c.trim().toLowerCase()))].filter(
      Boolean
    );

    if (!origin) {
      throw new ExternalProviderError(
        "Asal pengiriman toko belum dikonfigurasi. Silakan hubungi admin NANO STORE.",
        "Missing originSubdistrictId"
      );
    }

    if (!destination) {
      throw new ValidationError("Tujuan pengiriman wajib dipilih.");
    }

    if (couriers.length === 0) {
      throw new ValidationError("Minimal satu kurir aktif diperlukan untuk cek ongkir.");
    }

    const body = new URLSearchParams({
      origin,
      destination,
      weight: String(Math.max(100, Math.round(input.weightGram))),
      courier: couriers.join(":"),
    });

    const url = `${this.baseUrl}/calculate/domestic-cost`;
    const payload = await this.requestJson(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    });

    return normalizeRajaOngkirRates(payload);
  }
}
