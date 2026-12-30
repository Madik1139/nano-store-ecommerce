// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { InvalidSignatureError } from "@/lib/errors";

const { handleMidtransWebhookMock } = vi.hoisted(() => ({
  handleMidtransWebhookMock: vi.fn(),
}));

vi.mock("@/lib/services/order-service", () => ({
  getOrderService: () => ({
    handleMidtransWebhook: handleMidtransWebhookMock,
  }),
}));

import { POST } from "@/app/api/webhooks/midtrans/route";

describe("POST /api/webhooks/midtrans", () => {
  beforeEach(() => {
    handleMidtransWebhookMock.mockReset();
  });

  it("returns 401 on invalid SHA-512 signature", async () => {
    handleMidtransWebhookMock.mockRejectedValue(new InvalidSignatureError());

    const res = await POST(
      new Request("http://localhost:3000/api/webhooks/midtrans", {
        method: "POST",
        body: JSON.stringify({ order_id: "NS-20261230-001" }),
      })
    );

    expect(res.status).toBe(401);
  });

  it("returns 200 on verified webhook event", async () => {
    handleMidtransWebhookMock.mockResolvedValue({
      orderNumber: "NS-20261230-001",
      action: "MARKED_PAID",
    });

    const res = await POST(
      new Request("http://localhost:3000/api/webhooks/midtrans", {
        method: "POST",
        body: JSON.stringify({ order_id: "NS-20261230-001" }),
      })
    );

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.action).toBe("MARKED_PAID");
  });
});
