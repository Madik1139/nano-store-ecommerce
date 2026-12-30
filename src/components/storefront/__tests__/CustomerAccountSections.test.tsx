import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

vi.mock("@/actions/account-actions", () => ({
  saveAddressAction: vi.fn(),
  deleteAddressAction: vi.fn(),
  setDefaultAddressAction: vi.fn(),
}));

import { CustomerAddressBook } from "@/components/storefront/CustomerAddressBook";
import { CustomerOrderHistory } from "@/components/storefront/CustomerOrderHistory";

describe("Customer account sections", () => {
  it("renders saved addresses and default badge", () => {
    render(
      <CustomerAddressBook
        initialAddresses={[
          {
            id: "addr-1",
            label: "Rumah",
            recipientName: "Ibu Rina",
            phone: "6281234567890",
            addressLine: "Jl. Melati No. 14",
            subdistrictId: "622",
            destinationLabel: "Tambun Selatan, Bekasi",
            postalCode: "17510",
            isDefault: true,
          },
        ]}
      />
    );

    expect(screen.getByText("Rumah")).toBeInTheDocument();
    expect(screen.getByText("Alamat Utama")).toBeInTheDocument();
    expect(screen.getByText(/Tambun Selatan, Bekasi/i)).toBeInTheDocument();
  });

  it("renders customer order history and guest-order linking banner", () => {
    render(
      <CustomerOrderHistory
        linkedGuestOrderCount={2}
        orders={[
          {
            id: "ord-1",
            orderNumber: "NS-20261230-001",
            status: "WAITING_VERIFICATION",
            customerName: "Ibu Rina",
            customerPhone: "6281234567890",
            destinationLabel: "Tambun Selatan, Bekasi",
            courierCode: "jne",
            courierService: "REG",
            totalAmount: 157234,
            itemCount: 1,
            trackingNumber: null,
            paymentStatus: "WAITING_VERIFICATION",
            proofImageUrl: "https://res.cloudinary.com/demo/proof.jpg",
            createdAt: "2026-12-30T10:00:00.000Z",
            expiresAt: "2026-12-30T16:00:00.000Z",
          },
        ]}
      />
    );

    expect(screen.getByText(/2 pesanan tamu sebelumnya/i)).toBeInTheDocument();
    expect(screen.getByText("NS-20261230-001")).toBeInTheDocument();
    expect(screen.getByText("Menunggu Verifikasi")).toBeInTheDocument();
    expect(screen.getByText("Rp 157.234")).toBeInTheDocument();
  });
});
