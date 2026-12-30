import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { CheckoutContextDTO } from "@/lib/services/checkout-service";
import { useCartStore } from "@/store/cart-store";
import { useRecentOrdersStore } from "@/store/recent-orders-store";

const { pushMock, createOrderActionMock, useShippingRatesMock } = vi.hoisted(
  () => ({
    pushMock: vi.fn(),
    createOrderActionMock: vi.fn(),
    useShippingRatesMock: vi.fn(),
  })
);

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, refresh: vi.fn() }),
}));

vi.mock("@/actions/checkout-actions", () => ({
  createOrderAction: createOrderActionMock,
}));

vi.mock("@/hooks/use-shipping-lookup", () => ({
  useShippingAreaSearch: () => ({
    query: "",
    setQuery: vi.fn(),
    results: [],
    isLoading: false,
    error: null,
    reset: vi.fn(),
  }),
  useShippingRates: useShippingRatesMock,
}));

import { CheckoutClient } from "@/components/storefront/CheckoutClient";

const BASE_CONTEXT: CheckoutContextDTO = {
  originLabel: "Tambun, Bekasi",
  manualTransferEnabled: true,
  midtransEnabled: false,
  paymentExpiryHours: 6,
  uniqueCodeEnabled: true,
  returnPolicyText: "Retur 2x24 jam",
  user: {
    id: "user-1",
    name: "Ibu Rina",
    email: "rina@example.com",
  },
  savedAddresses: [
    {
      id: "addr-1",
      label: "Rumah",
      recipientName: "Ibu Rina Kartika",
      phone: "081234567890",
      addressLine: "Jl. Melati Indah Blok B2 No. 14",
      subdistrictId: "622",
      destinationLabel: "Tambun Selatan, Bekasi",
      postalCode: "17510",
      isDefault: true,
    },
  ],
};

function seedCart() {
  useCartStore.setState({
    items: [
      {
        variantId: "var-1",
        productId: "prod-1",
        slug: "dress-aira",
        productName: "Dress Aira Floral",
        colorName: "Sky Blue",
        colorHex: "#38BDF8",
        sizeLabel: "M",
        ageLabel: "7–8 Thn",
        price: 145000,
        compareAtPrice: null,
        weightGram: 250,
        imageUrl: "/logo.png",
        quantity: 2,
        maxStock: 5,
      },
    ],
    isOpen: false,
  });
}

describe("CheckoutClient", () => {
  beforeEach(() => {
    pushMock.mockReset();
    createOrderActionMock.mockReset();
    localStorage.clear();
    useCartStore.setState({ items: [], isOpen: false });
    useRecentOrdersStore.getState().clearRecentOrders();
    useShippingRatesMock.mockReturnValue({
      rates: [
        {
          courierCode: "jne",
          courierName: "JNE",
          service: "REG",
          description: "Layanan Reguler",
          cost: 12000,
          etd: "1-2 hari",
        },
      ],
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });
  });

  it("shows empty cart state with CTA to catalog when cart is empty", () => {
    render(<CheckoutClient context={BASE_CONTEXT} />);

    expect(screen.queryByTestId("active-order-card")).toBeNull();
    expect(screen.getByText(/Keranjang Belanja Kosong/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Jelajahi Katalog/i })).toHaveAttribute(
      "href",
      "/katalog"
    );
  });

  it("shows recovery card when cart is empty and an active pending order exists on this device", () => {
    useRecentOrdersStore.getState().addRecentOrder({
      orderNumber: "NS-20261230-007",
      totalAmount: 157234,
      status: "PENDING_PAYMENT",
      expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    });

    render(<CheckoutClient context={BASE_CONTEXT} />);

    expect(screen.getByTestId("active-order-card")).toBeInTheDocument();
    expect(
      screen.getByText(/Pesanan Menunggu Pembayaran \(NS-20261230-007\)/i)
    ).toBeInTheDocument();
    expect(screen.getByText("Rp 157.234")).toHaveClass("tabular-nums");
    expect(
      screen.getByRole("link", { name: /Kembali ke Halaman Pembayaran/i })
    ).toHaveAttribute("href", "/pesanan/NS-20261230-007");
  });

  it("hides recovery card when the stored pending order has already passed expiresAt", () => {
    useRecentOrdersStore.getState().addRecentOrder({
      orderNumber: "NS-20261230-005",
      totalAmount: 157234,
      status: "PENDING_PAYMENT",
      expiresAt: new Date(Date.now() - 60_000).toISOString(),
      createdAt: new Date().toISOString(),
    });

    render(<CheckoutClient context={BASE_CONTEXT} />);
    expect(screen.queryByTestId("active-order-card")).toBeNull();
  });

  it("auto-fills saved address, enforces no-cancel checkbox gate, records recent order, and redirects on success", async () => {
    seedCart();
    createOrderActionMock.mockResolvedValue({
      ok: true,
      data: {
        orderNumber: "NS-20261230-001",
        status: "PENDING_PAYMENT",
        subtotal: 290000,
        shippingCost: 12000,
        uniqueCode: 123,
        totalAmount: 302123,
        expiresAt: "2026-12-30T16:00:00.000Z",
        paymentProvider: "MANUAL",
      },
    });

    const user = userEvent.setup();
    render(<CheckoutClient context={BASE_CONTEXT} />);

    // Auto-filled default saved address
    expect(screen.getByDisplayValue("Ibu Rina Kartika")).toBeInTheDocument();
    expect(screen.getByTestId("checkout-total")).toHaveTextContent("Rp 302.000");

    // Submit CTA MUST be disabled until no-cancel policy checkbox is checked
    const submitButton = screen.getByRole("button", {
      name: /Buat Pesanan Sekarang/i,
    });
    expect(submitButton).toBeDisabled();

    const policyCheckbox = screen.getByRole("checkbox", {
      name: /pesanan tidak dapat dibatalkan setelah dibuat/i,
    });
    await user.click(policyCheckbox);
    expect(submitButton).toBeEnabled();

    await user.click(submitButton);

    await waitFor(() => {
      expect(createOrderActionMock).toHaveBeenCalledWith(
        expect.objectContaining({
          customerName: "Ibu Rina Kartika",
          courierCode: "jne",
          courierService: "REG",
          confirmNoCancel: true,
        })
      );
      expect(pushMock).toHaveBeenCalledWith("/pesanan/NS-20261230-001");
      expect(useCartStore.getState().items).toHaveLength(0);
      expect(useRecentOrdersStore.getState().orders).toHaveLength(1);
      expect(useRecentOrdersStore.getState().orders[0]).toMatchObject({
        orderNumber: "NS-20261230-001",
        totalAmount: 302123,
        status: "PENDING_PAYMENT",
        expiresAt: "2026-12-30T16:00:00.000Z",
      });
    });
  });
});
