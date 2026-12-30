import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { useCartStore } from "@/store/cart-store";

describe("CartDrawer", () => {
  beforeEach(() => {
    useCartStore.getState().clearCart();
    useCartStore.getState().openCart();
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
});
