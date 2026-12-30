import { describe, expect, it, vi } from "vitest";
import {
  normalizeRajaOngkirAreas,
  normalizeRajaOngkirRates,
  RajaOngkirV2Adapter,
} from "@/lib/adapters/shipping/rajaongkir";
import { ExternalProviderError, ValidationError } from "@/lib/errors";

describe("RajaOngkirV2Adapter", () => {
  it("normalizes destination areas from Komerce V2 payload", () => {
    const areas = normalizeRajaOngkirAreas({
      data: [
        {
          id: 17510,
          subdistrict_name: "Tambun",
          district_name: "Tambun Selatan",
          city_name: "Bekasi",
          province_name: "Jawa Barat",
          zip_code: "17510",
        },
      ],
    });

    expect(areas).toHaveLength(1);
    expect(areas[0]).toEqual({
      id: "17510",
      label: "Tambun, Tambun Selatan, Bekasi, Jawa Barat (17510)",
      subdistrictName: "Tambun",
      districtName: "Tambun Selatan",
      cityName: "Bekasi",
      provinceName: "Jawa Barat",
      postalCode: "17510",
    });
  });

  it("normalizes both flat V2 and nested cost shapes sorted by cost", () => {
    const flat = normalizeRajaOngkirRates({
      data: [
        { code: "JNE", name: "JNE", service: "YES", description: "Yakin Esok Sampai", cost: 24000, etd: "1-1 day" },
        { code: "JNT", name: "J&T", service: "EZ", description: "Reguler", cost: 12000, etd: "2-3 day" },
      ],
    });

    expect(flat.map((r) => `${r.courierCode}:${r.service}:${r.cost}`)).toEqual([
      "jnt:EZ:12000",
      "jne:YES:24000",
    ]);

    const nested = normalizeRajaOngkirRates({
      data: [
        {
          code: "sicepat",
          name: "SiCepat",
          costs: [
            {
              service: "REG",
              description: "Layanan Reguler",
              cost: [{ value: 15000, etd: "1-2" }],
            },
          ],
        },
      ],
    });

    expect(nested[0]).toMatchObject({
      courierCode: "sicepat",
      service: "REG",
      cost: 15000,
    });
  });

  it("sends key header and parses searchAreas & getRates", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: [{ id: 1001, label: "Bekasi Utara, Bekasi, Jawa Barat" }],
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: [
              { code: "jne", name: "JNE", service: "REG", description: "Reguler", cost: 11000, etd: "1-2 day" },
            ],
          }),
          { status: 200 }
        )
      );

    const adapter = new RajaOngkirV2Adapter({
      apiKey: "secret-key",
      baseUrl: "https://rajaongkir.komerce.id/api/v1",
      fetchImpl: fetchMock,
    });

    const areas = await adapter.searchAreas("bekasi");
    expect(areas).toHaveLength(1);
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining("/destination/domestic-destination?search=bekasi"),
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({ key: "secret-key" }),
      })
    );

    const rates = await adapter.getRates({
      originSubdistrictId: "501",
      destinationSubdistrictId: "1001",
      weightGram: 500,
      couriers: ["jne", "jnt"],
    });

    expect(rates).toHaveLength(1);
    expect(rates[0]?.cost).toBe(11000);
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "https://rajaongkir.komerce.id/api/v1/calculate/domestic-cost",
      expect.objectContaining({
        method: "POST",
        body: "origin=501&destination=1001&weight=500&courier=jne%3Ajnt",
      })
    );
  });

  it("throws ExternalProviderError on missing key or rate limit (429)", async () => {
    const unconfigured = new RajaOngkirV2Adapter({ apiKey: "" });
    await expect(unconfigured.searchAreas("bekasi")).rejects.toThrow(
      ExternalProviderError
    );

    const limitedFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response(JSON.stringify({ meta: { message: "Quota exceeded" } }), {
          status: 429,
        })
      );
    const adapter = new RajaOngkirV2Adapter({
      apiKey: "k",
      fetchImpl: limitedFetch,
    });
    await expect(adapter.searchAreas("bekasi")).rejects.toThrow(
      ExternalProviderError
    );
    await expect(adapter.searchAreas("ab")).rejects.toThrow(ValidationError);
  });
});
