import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { trackOrderActionMock } = vi.hoisted(() => ({
  trackOrderActionMock: vi.fn(),
}));

vi.mock("@/actions/order-actions", () => ({
  trackOrderAction: trackOrderActionMock,
}));

import { TrackOrderClient } from "@/components/storefront/TrackOrderClient";
import { useRecentOrdersStore } from "@/store/recent-orders-store";

describe("TrackOrderClient", () => {
  beforeEach(() => {
    localStorage.clear();
    trackOrderActionMock.mockReset();
    useRecentOrdersStore.getState().clearRecentOrders();
  });

  it("renders status badge and tracking number when order matches phone", async () => {
    trackOrderActionMock.mockResolvedValue({
      ok: true,
      data: {
        orderNumber: "NS-20261230-001",
        status: "SHIPPED",
        customerName: "Ibu Rina",
        destinationLabel: "Tambun Selatan, Bekasi",
        courierCode: "jne",
        courierService: "REG",
        shippingCost: 12000,
        subtotal: 145000,
        uniqueCode: 234,
        totalAmount: 157234,
        trackingNumber: "JNE1234567890",
        expiresAt: "2026-12-30T16:00:00.000Z",
        createdAt: "2026-12-30T10:00:00.000Z",
        items: [
          {
            id: "oi-1",
            variantId: "var-1",
            productNameSnapshot: "Dress Aira Floral",
            variantLabelSnapshot: "Sky Blue · M",
            priceSnapshot: 145000,
            weightGramSnapshot: 250,
            quantity: 1,
            imageUrlSnapshot: "/logo.png",
          },
        ],
        payment: {
          provider: "MANUAL",
          status: "PAID",
          proofImageUrl: null,
          rejectionReason: null,
          paidAt: "2026-12-30T11:00:00.000Z",
        },
      },
    });

    const user = userEvent.setup();
    render(<TrackOrderClient />);

    await user.type(screen.getByLabelText(/Nomor Pesanan/i), "NS-20261230-001");
    await user.type(screen.getByLabelText(/Nomor WhatsApp Pembeli/i), "081234567890");
    await user.click(screen.getByRole("button", { name: /Cek Status Pesanan/i }));

    await waitFor(() => {
      expect(screen.getByText("JNE1234567890")).toBeInTheDocument();
      expect(screen.getAllByText("Dikirim").length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText("Rp 157.234").length).toBeGreaterThanOrEqual(1);
      expect(useRecentOrdersStore.getState().orders).toEqual([
        {
          orderNumber: "NS-20261230-001",
          totalAmount: 157234,
          status: "SHIPPED",
          expiresAt: "2026-12-30T16:00:00.000Z",
          createdAt: "2026-12-30T10:00:00.000Z",
        },
      ]);
    });
  });

  it("displays generic not-found alert on mismatch", async () => {
    trackOrderActionMock.mockResolvedValue({
      ok: false,
      error:
        "Pesanan tidak ditemukan. Pastikan nomor pesanan dan nomor WhatsApp yang dimasukkan sudah sesuai.",
    });

    const user = userEvent.setup();
    render(<TrackOrderClient />);

    await user.type(screen.getByLabelText(/Nomor Pesanan/i), "NS-20261230-999");
    await user.type(screen.getByLabelText(/Nomor WhatsApp Pembeli/i), "081234567890");
    await user.click(screen.getByRole("button", { name: /Cek Status Pesanan/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        /Pesanan tidak ditemukan/i
      );
      expect(useRecentOrdersStore.getState().orders).toHaveLength(0);
    });
  });

  it("renders recent orders section below manual form with effective status and remove action", async () => {
    const user = userEvent.setup();
    useRecentOrdersStore.getState().addRecentOrder({
      orderNumber: "NS-20261230-020",
      totalAmount: 145123,
      status: "PENDING_PAYMENT",
      expiresAt: new Date(Date.now() - 60_000).toISOString(),
      createdAt: "2026-12-30T10:00:00.000Z",
    });
    useRecentOrdersStore.getState().addRecentOrder({
      orderNumber: "NS-20261230-021",
      totalAmount: 215432,
      status: "PENDING_PAYMENT",
      expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      createdAt: "2026-12-30T11:00:00.000Z",
    });

    render(<TrackOrderClient />);

    // Manual tracking form remains at the top
    expect(screen.getByLabelText(/Nomor Pesanan/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Pesanan Terakhir di Perangkat Ini/i })
    ).toBeInTheDocument();

    expect(screen.getByText("NS-20261230-021")).toHaveAttribute(
      "href",
      "/pesanan/NS-20261230-021"
    );
    expect(screen.getByText("Kedaluwarsa")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Lanjut Bayar/i })
    ).toHaveAttribute("href", "/pesanan/NS-20261230-021");

    await user.click(
      screen.getByRole("button", {
        name: /Hapus NS-20261230-020 dari daftar perangkat/i,
      })
    );

    expect(screen.queryByText("NS-20261230-020")).toBeNull();
    expect(useRecentOrdersStore.getState().orders).toHaveLength(1);
  });
});
