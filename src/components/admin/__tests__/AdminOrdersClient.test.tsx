import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminOrderDetailDTO } from "@/lib/repositories/admin-order-repository";

const pushMock = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

vi.mock("@/actions/admin-order-actions", () => ({
  approvePaymentAction: vi.fn(),
  rejectPaymentAction: vi.fn(),
  shipOrderAction: vi.fn(async ({ trackingNumber }) => ({
    ok: true,
    data: { ...ORDERS[1]!, status: "SHIPPED", trackingNumber },
  })),
  completeOrderAction: vi.fn(),
  cancelOrderAction: vi.fn(),
}));

import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";

const ORDERS: AdminOrderDetailDTO[] = [
  {
    id: "ord-1",
    orderNumber: "NS-20261230-001",
    status: "WAITING_VERIFICATION",
    customerName: "Ayu",
    customerPhone: "628111111111",
    customerEmail: null,
    shippingAddress: "Jl. 1",
    destinationLabel: "Bekasi",
    courierCode: "jne",
    courierService: "REG",
    shippingCost: 10000,
    subtotal: 100000,
    uniqueCode: 111,
    totalAmount: 110111,
    trackingNumber: null,
    notes: null,
    expiresAt: "2026-12-30T16:00:00.000Z",
    stockRestoredAt: null,
    createdAt: "2026-12-30T10:00:00.000Z",
    items: [],
    payment: null,
  },
  {
    id: "ord-2",
    orderNumber: "NS-20261230-002",
    status: "PROCESSING",
    customerName: "Rina",
    customerPhone: "628222222222",
    customerEmail: null,
    shippingAddress: "Jl. 2",
    destinationLabel: "Jakarta",
    courierCode: "sicepat",
    courierService: "REG",
    shippingCost: 12000,
    subtotal: 150000,
    uniqueCode: 222,
    totalAmount: 162222,
    trackingNumber: null,
    notes: null,
    expiresAt: "2026-12-30T16:00:00.000Z",
    stockRestoredAt: null,
    createdAt: "2026-12-30T10:30:00.000Z",
    items: [],
    payment: null,
  },
];

describe("AdminOrdersClient", () => {
  beforeEach(() => {
    pushMock.mockReset();
  });

  it("renders server-backed status filter links, search, pagination, and saves tracking number", async () => {
    const user = userEvent.setup();
    render(
      <AdminOrdersClient
        initialOrders={ORDERS}
        initialStatusCounts={{
          PENDING_PAYMENT: 0,
          WAITING_VERIFICATION: 1,
          PROCESSING: 1,
          SHIPPED: 0,
          COMPLETED: 0,
          CANCELLED: 0,
          EXPIRED: 0,
        }}
        currentPage={1}
        totalPages={2}
        totalFilteredCount={30}
        expiredCount={0}
      />
    );

    expect(screen.getByRole("link", { name: /Sedang Diproses/i })).toHaveAttribute(
      "href",
      "/admin/pesanan?status=PROCESSING"
    );
    expect(screen.getByRole("link", { name: /Berikutnya/i })).toHaveAttribute(
      "href",
      "/admin/pesanan?page=2"
    );

    await user.type(screen.getByLabelText("Cari pesanan admin"), "Rina");
    await user.click(screen.getByRole("button", { name: "Cari" }));
    expect(pushMock).toHaveBeenCalledWith("/admin/pesanan?q=Rina");

    await user.click(screen.getByRole("button", { name: /Input Resi/i }));
    await user.type(screen.getByLabelText("Nomor Resi"), "SC123456789");
    await user.click(screen.getByRole("button", { name: /Simpan & Tandai Dikirim/i }));

    expect(await screen.findByRole("status")).toHaveTextContent("SC123456789");
  });
});
