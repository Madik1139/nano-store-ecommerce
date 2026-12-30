import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { OrderPaymentPageDTO } from "@/lib/services/order-service";
import { useRecentOrdersStore } from "@/store/recent-orders-store";

const { submitPaymentProofActionMock } = vi.hoisted(() => ({
  submitPaymentProofActionMock: vi.fn(),
}));

vi.mock("@/actions/order-actions", () => ({
  submitPaymentProofAction: submitPaymentProofActionMock,
}));

import { OrderPaymentClient } from "@/components/storefront/OrderPaymentClient";

function makeOrderDTO(
  overrides: Partial<OrderPaymentPageDTO> = {}
): OrderPaymentPageDTO {
  return {
    id: "ord-1",
    orderNumber: "NS-20261230-001",
    userId: null,
    status: "PENDING_PAYMENT",
    customerName: "Ibu Rina",
    customerPhone: "6281234567890",
    customerEmail: "rina@example.com",
    shippingAddress: "Jl. Melati No. 14",
    destinationSubdistrictId: "622",
    destinationLabel: "Tambun Selatan, Bekasi",
    courierCode: "jne",
    courierService: "REG",
    shippingCost: 12000,
    subtotal: 145000,
    uniqueCode: 234,
    totalAmount: 157234,
    trackingNumber: null,
    notes: null,
    expiresAt: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
    items: [
      {
        id: "oi-1",
        variantId: "var-1",
        productNameSnapshot: "Dress Aira Floral",
        variantLabelSnapshot: "Sky Blue · M (7–8 Thn)",
        priceSnapshot: 145000,
        weightGramSnapshot: 250,
        quantity: 1,
        imageUrlSnapshot: "/logo.png",
      },
    ],
    payment: {
      id: "pay-1",
      provider: "MANUAL",
      channel: null,
      amount: 157234,
      status: "PENDING",
      bankAccounts: [
        {
          bankName: "BCA",
          accountNumber: "1234567890",
          accountHolder: "NANO STORE",
        },
      ],
      proofImageUrl: null,
      rejectionReason: null,
      snapToken: null,
      paidAt: null,
    },
    storeName: "NANO STORE",
    whatsappNumber: "081299998888",
    whatsappConfirmUrl: "https://wa.me/6281299998888?text=Halo",
    returnPolicyText: "Retur 2x24 jam",
    bankAccounts: [
      {
        bankName: "BCA",
        accountNumber: "1234567890",
        accountHolder: "NANO STORE",
      },
    ],
    ...overrides,
  };
}

describe("OrderPaymentClient", () => {
  beforeEach(() => {
    localStorage.clear();
    submitPaymentProofActionMock.mockReset();
    useRecentOrdersStore.getState().clearRecentOrders();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders tabular-nums total, countdown, bank details, copy buttons, and WA shortcut", () => {
    render(<OrderPaymentClient initialOrder={makeOrderDTO()} />);

    expect(screen.getByText("NS-20261230-001")).toBeInTheDocument();
    expect(screen.getByTestId("payment-countdown")).toHaveClass("tabular-nums");
    expect(screen.getByTestId("payment-total-amount")).toHaveTextContent(
      "Rp 157.234"
    );
    expect(screen.getByText("1234567890")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Salin Total/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Salin Rekening/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Konfirmasi via WhatsApp/i })
    ).toHaveAttribute("href", "https://wa.me/6281299998888?text=Halo");
  });

  it("displays expired banner and hides transfer/upload controls when order is EXPIRED", () => {
    useRecentOrdersStore.getState().addRecentOrder({
      orderNumber: "NS-20261230-001",
      totalAmount: 157234,
      status: "PENDING_PAYMENT",
      expiresAt: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    });

    render(
      <OrderPaymentClient
        initialOrder={makeOrderDTO({
          status: "EXPIRED",
          expiresAt: new Date(Date.now() - 60_000).toISOString(),
        })}
      />
    );

    expect(
      screen.getByText(/Batas waktu pembayaran telah berakhir/i)
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Kirim Bukti Transfer/i })).toBeNull();
    expect(useRecentOrdersStore.getState().orders[0]?.status).toBe("EXPIRED");
  });

  it("does not add untracked orders to recent-orders-store on mount", () => {
    render(<OrderPaymentClient initialOrder={makeOrderDTO()} />);
    expect(useRecentOrdersStore.getState().orders).toHaveLength(0);
  });

  it("syncs tracked order status to WAITING_VERIFICATION after uploading payment proof", async () => {
    const user = userEvent.setup();
    useRecentOrdersStore.getState().addRecentOrder({
      orderNumber: "NS-20261230-001",
      totalAmount: 157234,
      status: "PENDING_PAYMENT",
      expiresAt: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    });

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          ok: true,
          data: { url: "https://cdn.example.com/proof.png" },
        }),
      })
    );

    submitPaymentProofActionMock.mockResolvedValue({
      ok: true,
      data: makeOrderDTO({
        status: "WAITING_VERIFICATION",
        payment: {
          id: "pay-1",
          provider: "MANUAL",
          channel: null,
          amount: 157234,
          status: "WAITING_VERIFICATION",
          bankAccounts: [],
          proofImageUrl: "https://cdn.example.com/proof.png",
          rejectionReason: null,
          snapToken: null,
          paidAt: null,
        },
      }),
    });

    render(<OrderPaymentClient initialOrder={makeOrderDTO()} />);

    const fileInput = screen.getByLabelText(/Pilih file bukti transfer/i);
    const file = new File(["proof-bytes"], "bukti.png", { type: "image/png" });
    await user.upload(fileInput, file);
    await user.click(
      screen.getByRole("button", { name: /Kirim Bukti Transfer/i })
    );

    await waitFor(() => {
      expect(useRecentOrdersStore.getState().orders[0]?.status).toBe(
        "WAITING_VERIFICATION"
      );
    });
  });
});
