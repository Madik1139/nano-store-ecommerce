import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { AdminOrderDetailDTO } from "@/lib/repositories/admin-order-repository";
import { PrintLabel } from "@/components/admin/PrintLabel";

const ORDER_FIXTURE: AdminOrderDetailDTO = {
  id: "ord-1",
  orderNumber: "NS-20261230-007",
  status: "SHIPPED",
  customerName: "Bunda Nisa",
  customerPhone: "6281234567890",
  customerEmail: null,
  shippingAddress: "Jl. Mawar No. 5",
  destinationLabel: "Bekasi Timur, Kota Bekasi",
  courierCode: "jnt",
  courierService: "EZ",
  shippingCost: 11000,
  subtotal: 149000,
  uniqueCode: 109,
  totalAmount: 160109,
  trackingNumber: "JP987654321",
  notes: "Mohon dibungkus rapi",
  expiresAt: "2026-12-30T16:00:00.000Z",
  stockRestoredAt: null,
  createdAt: "2026-12-30T10:00:00.000Z",
  items: [
    {
      id: "oi-1",
      variantId: "v-1",
      productNameSnapshot: "Clara Midi Dress",
      variantLabelSnapshot: "Sky Blue · M (7–8 Thn)",
      priceSnapshot: 149000,
      weightGramSnapshot: 260,
      quantity: 1,
      imageUrlSnapshot: "/images/products/dress-clara-sky.jpg",
    },
  ],
  payment: null,
};

describe("PrintLabel", () => {
  it("renders A6 shipping label and toggles to invoice totals mode", async () => {
    const user = userEvent.setup();
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});

    render(
      <PrintLabel
        order={ORDER_FIXTURE}
        storeName="NANO STORE"
        originLabel="Tambun Selatan, Bekasi"
        whatsappNumber="6285232005698"
      />
    );

    expect(screen.getByText("JP987654321")).toBeInTheDocument();
    expect(screen.getByText("Bunda Nisa")).toBeInTheDocument();
    expect(screen.getByText(/WA: 6285232005698/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Invoice Ringkas" }));
    expect(screen.getByText("Rp 160.109")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Cetak/i }));
    expect(printSpy).toHaveBeenCalledTimes(1);
    printSpy.mockRestore();
  });
});
