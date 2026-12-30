// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { expireStaleOrdersMock } = vi.hoisted(() => ({
  expireStaleOrdersMock: vi.fn(),
}));

vi.mock("@/lib/orders/expire", () => ({
  expireStaleOrders: expireStaleOrdersMock,
}));

import { GET } from "@/app/api/cron/expire-orders/route";

describe("GET /api/cron/expire-orders", () => {
  const originalSecret = process.env.CRON_SECRET;

  beforeEach(() => {
    expireStaleOrdersMock.mockReset();
    process.env.CRON_SECRET = "test-cron-secret-2026";
  });

  afterEach(() => {
    process.env.CRON_SECRET = originalSecret;
  });

  it("returns 401 when Authorization header is missing or invalid", async () => {
    const missing = await GET(new Request("http://localhost:3000/api/cron/expire-orders"));
    expect(missing.status).toBe(401);

    const wrong = await GET(
      new Request("http://localhost:3000/api/cron/expire-orders", {
        headers: { authorization: "Bearer wrong-secret" },
      })
    );
    expect(wrong.status).toBe(401);
    expect(expireStaleOrdersMock).not.toHaveBeenCalled();
  });

  it("runs expireStaleOrders and returns 200 when Bearer CRON_SECRET matches", async () => {
    expireStaleOrdersMock.mockResolvedValue({
      expiredCount: 3,
      expiredOrderIds: ["ord-1", "ord-2", "ord-3"],
    });

    const response = await GET(
      new Request("http://localhost:3000/api/cron/expire-orders", {
        headers: { authorization: "Bearer test-cron-secret-2026" },
      })
    );

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.ok).toBe(true);
    expect(body.data.expiredCount).toBe(3);
  });
});
