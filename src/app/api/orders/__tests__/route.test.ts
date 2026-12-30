// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  revalidatePath: vi.fn(),
  createOrder: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
}));

vi.mock("@/lib/auth", () => ({
  auth: mocks.auth,
}));

vi.mock("@/lib/services/checkout-service", () => ({
  getCheckoutService: () => ({
    createOrder: mocks.createOrder,
  }),
}));

import { POST } from "@/app/api/orders/route";

describe("POST /api/orders", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.mockResolvedValue(null);
  });

  it("creates order and revalidates catalog, account, and admin paths", async () => {
    mocks.createOrder.mockResolvedValueOnce({
      orderNumber: "NS-20261231-001-K7M4",
      status: "PENDING_PAYMENT",
      totalAmount: 161234,
    });

    const response = await POST(
      new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [{ variantId: "var-1", quantity: 1 }],
          customerName: "Ibu Rina",
          customerPhone: "085232005698",
          customerEmail: "rina@example.com",
          shippingAddress: "Jl. Melati Indah No. 14",
          destinationSubdistrictId: "622",
          destinationLabel: "Tambun Selatan, Bekasi",
          postalCode: "17510",
          courierCode: "jne",
          courierService: "REG",
          paymentMethod: "MANUAL",
          confirmNoCancel: true,
        }),
      })
    );

    expect(response.status).toBe(201);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/katalog");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/akun");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/admin");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/admin/pesanan");
  });
});
