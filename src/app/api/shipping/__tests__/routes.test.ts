// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const { searchAreasMock, getRatesMock } = vi.hoisted(() => ({
  searchAreasMock: vi.fn(),
  getRatesMock: vi.fn(),
}));

vi.mock("@/lib/services/shipping-service", () => ({
  getShippingService: () => ({
    searchAreas: searchAreasMock,
    getRates: getRatesMock,
  }),
}));

import { GET as searchGet } from "@/app/api/shipping/search/route";
import { POST as ratesPost } from "@/app/api/shipping/rates/route";

describe("shipping API routes", () => {
  beforeEach(() => {
    searchAreasMock.mockReset();
    getRatesMock.mockReset();
  });

  it("validates query length and returns cached areas on GET /api/shipping/search", async () => {
    const badRes = await searchGet(
      new Request("http://localhost:3000/api/shipping/search?q=ab")
    );
    expect(badRes.status).toBe(400);

    searchAreasMock.mockResolvedValue({
      query: "tambun",
      areas: [{ id: "622", label: "Tambun Selatan, Bekasi" }],
      cached: true,
    });

    const okRes = await searchGet(
      new Request("http://localhost:3000/api/shipping/search?q=tambun")
    );
    expect(okRes.status).toBe(200);
    const body = await okRes.json();
    expect(body.ok).toBe(true);
    expect(body.data.cached).toBe(true);
  });

  it("validates body and returns shipping rates on POST /api/shipping/rates", async () => {
    const badRes = await ratesPost(
      new Request("http://localhost:3000/api/shipping/rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destinationSubdistrictId: "", weightGram: 0 }),
      })
    );
    expect(badRes.status).toBe(400);

    getRatesMock.mockResolvedValue({
      originLabel: "Tambun, Bekasi",
      destinationSubdistrictId: "622",
      weightGram: 500,
      rates: [{ courierCode: "jne", service: "REG", cost: 12000 }],
      cached: false,
    });

    const okRes = await ratesPost(
      new Request("http://localhost:3000/api/shipping/rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinationSubdistrictId: "622",
          weightGram: 500,
        }),
      })
    );
    expect(okRes.status).toBe(200);
    const body = await okRes.json();
    expect(body.data.rates[0].cost).toBe(12000);
  });
});
