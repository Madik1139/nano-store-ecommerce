import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { useCartStore } from "@/store/cart-store";
import { useRecentOrdersStore } from "@/store/recent-orders-store";

describe("CartDrawer", () => {
  beforeEach(() => {
    localStorage.clear();
    useCartStore.getState().clearCart();
    useCartStore.getState().openCart();
    useRecentOrdersStore.getState().clearRecentOrders();
  });

  it("shows friendly empty state when cart has no items", () => {
    render(<CartDrawer />);
    expect(screen.getByText("Keranjang Belanja Masih Kosong")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Jelajahi Katalog" })).toHaveAttribute(
      "href",
      "/katalog"
    );
  });

  it("renders cart items with tabular-nums subtotal and respects maxStock clamping", async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem({
      variantId: "var-clara-sky-m",
      productId: "prod-clara-dress",
      slug: "clara-smocked-floral-midi-dress",
      productName: "Clara Smocked Floral Midi Dress",
      colorName: "Sky Blue",
      colorHex: "#7DD3FC",
      sizeLabel: "M",
      ageLabel: "7–8 Thn",
      price: 149000,
      compareAtPrice: 185000,
      weightGram: 260,
      imageUrl: "/images/products/dress-clara-sky.jpg",
      maxStock: 2,
      quantity: 1,
    });

    render(<CartDrawer />);

    expect(screen.getByText("Clara Smocked Floral Midi Dress")).toBeInTheDocument();
    expect(screen.getByTestId("cart-subtotal")).toHaveTextContent("Rp 149.000");
    expect(screen.getByTestId("cart-subtotal")).toHaveClass("tabular-nums");

    const plusBtn = screen.getByRole("button", {
      name: /Tambah jumlah Clara Smocked Floral Midi Dress/i,
    });
    await user.click(plusBtn);

    expect(screen.getByTestId("cart-qty-var-clara-sky-m")).toHaveTextContent("2");
    expect(screen.getByTestId("cart-subtotal")).toHaveTextContent("Rp 298.000");
    expect(plusBtn).toBeDisabled();

    const removeBtn = screen.getByRole("button", {
      name: /Hapus Clara Smocked Floral Midi Dress/i,
    });
    await user.click(removeBtn);
    expect(screen.getByText("Keranjang Belanja Masih Kosong")).toBeInTheDocument();
  });

  it("displays compact active unpaid order banner and closes drawer on click", async () => {
    const user = userEvent.setup();
    useRecentOrdersStore.getState().addRecentOrder({
      orderNumber: "NS-20261230-010",
      totalAmount: 185123,
      status: "PENDING_PAYMENT",
      expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    });

    render(<CartDrawer />);

    expect(screen.getByTestId("active-order-banner")).toBeInTheDocument();
    expect(screen.getByText(/NS-20261230-010/i)).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /Buka Pembayaran/i });
    expect(link).toHaveAttribute("href", "/pesanan/NS-20261230-010");
    link.addEventListener("click", (event) => event.preventDefault());

    await user.click(link);
    expect(useCartStore.getState().isOpen).toBe(false);
  });

  it("hides active order banner when recent order is expired or completed", () => {
    useRecentOrdersStore.getState().addRecentOrder({
      orderNumber: "NS-20261230-011",
      totalAmount: 185123,
      status: "COMPLETED",
      expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
    });

    render(<CartDrawer />);
    expect(screen.queryByTestId("active-order-banner")).toBeNull();
  });
});
