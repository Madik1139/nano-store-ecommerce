import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminOrderDetailDTO } from "@/lib/repositories/admin-order-repository";

const approvePaymentAction = vi.hoisted(() => vi.fn());
const rejectPaymentAction = vi.hoisted(() => vi.fn());

vi.mock("@/actions/admin-order-actions", () => ({
  approvePaymentAction,
  rejectPaymentAction,
}));

import { VerifyPaymentModal } from "@/components/admin/VerifyPaymentModal";

const SAMPLE_ORDER: AdminOrderDetailDTO = {
  id: "ord-1",
  orderNumber: "NS-20261230-001",
  status: "WAITING_VERIFICATION",
  customerName: "Siti Rahma",
  customerPhone: "6285232005698",
  customerEmail: null,
  shippingAddress: "Jl. Melati No. 10",
  destinationLabel: "Tambun Selatan, Bekasi",
  courierCode: "jne",
  courierService: "REG",
  shippingCost: 12000,
  subtotal: 149000,
  uniqueCode: 234,
  totalAmount: 161234,
  trackingNumber: null,
  notes: null,
  expiresAt: "2026-12-30T16:00:00.000Z",
  stockRestoredAt: null,
  createdAt: "2026-12-30T10:00:00.000Z",
  items: [],
  payment: {
    id: "pay-1",
    provider: "MANUAL",
    channel: null,
    amount: 161234,
    status: "WAITING_VERIFICATION",
    bankAccounts: [
      { bankName: "BCA", accountNumber: "1234567890", accountHolder: "NANO STORE" },
    ],
    proofImageUrl: "https://res.cloudinary.com/demo/proof.jpg",
    rejectionReason: null,
    verifiedByUserId: null,
    paidAt: null,
  },
};

describe("VerifyPaymentModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requires rejection reason before rejecting proof", async () => {
    const user = userEvent.setup();
    render(
      <VerifyPaymentModal
        order={SAMPLE_ORDER}
        open
        onOpenChange={vi.fn()}
        onOrderUpdated={vi.fn()}
      />
    );

    expect(screen.getByText("Rp 161.234")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Tolak Bukti/i }));
    await user.click(screen.getByRole("button", { name: /Kirim Penolakan/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("minimal 5 karakter");
    expect(rejectPaymentAction).not.toHaveBeenCalled();
  });

  it("calls approvePaymentAction when Approve clicked", async () => {
    const user = userEvent.setup();
    const updatedOrder = { ...SAMPLE_ORDER, status: "PROCESSING" as const };
    approvePaymentAction.mockResolvedValueOnce({ ok: true, data: updatedOrder });
    const onOrderUpdated = vi.fn();

    render(
      <VerifyPaymentModal
        order={SAMPLE_ORDER}
        open
        onOpenChange={vi.fn()}
        onOrderUpdated={onOrderUpdated}
      />
    );

    await user.click(screen.getByRole("button", { name: /Approve & Proses/i }));
    expect(approvePaymentAction).toHaveBeenCalledWith({ orderId: "ord-1" });
    expect(onOrderUpdated).toHaveBeenCalledWith(updatedOrder);
  });

  it("displays an explicit caution notice when approving an order without uploaded web proof", () => {
    render(
      <VerifyPaymentModal
        order={{
          ...SAMPLE_ORDER,
          status: "PENDING_PAYMENT",
          payment: {
            ...SAMPLE_ORDER.payment!,
            status: "PENDING",
            proofImageUrl: null,
          },
        }}
        open
        onOpenChange={vi.fn()}
        onOrderUpdated={vi.fn()}
      />
    );

    expect(screen.getByRole("note")).toHaveTextContent(
      /Belum ada bukti transfer yang diunggah di web/i
    );
  });
});
