import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductDetailClient } from "@/components/storefront/ProductDetailClient";
import { MOCK_PRODUCTS, MOCK_STORE_CONFIG } from "@/lib/repositories/mock-data";
import { useCartStore } from "@/store/cart-store";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

describe("ProductDetailClient", () => {
  const clara = MOCK_PRODUCTS.find((p) => p.slug === "clara-smocked-floral-midi-dress")!;

  beforeEach(() => {
    mockPush.mockReset();
    useCartStore.getState().clearCart();
    useCartStore.getState().closeCart();
  });

  it("renders tabular-nums price, disables out-of-stock sizes, switches color, and adds selection to cart", async () => {
    const user = userEvent.setup();
    render(<ProductDetailClient product={clara} storeConfig={MOCK_STORE_CONFIG} />);

    const price = screen.getByTestId("pdp-price");
    expect(price).toHaveTextContent("Rp 149.000");
    expect(price).toHaveClass("tabular-nums");

    const xlSky = screen.getByRole("radio", { name: /XL · 11–12 Thn/i });
    expect(xlSky).toBeDisabled();

    await user.click(screen.getByRole("radio", { name: /Warna Blossom Pink/i }));
    const xlPink = screen.getByRole("radio", { name: /XL · 11–12 Thn/i });
    expect(xlPink).not.toBeDisabled();

    expect(screen.getByTestId("mobile-sticky-cta")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Tambah ke Cart" }));
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0]?.colorName).toBe("Blossom Pink");
    expect(useCartStore.getState().isOpen).toBe(true);
  });

  it("opens and closes the Size Chart modal with garment measurement headers", async () => {
    const user = userEvent.setup();
    render(<ProductDetailClient product={clara} storeConfig={MOCK_STORE_CONFIG} />);

    await user.click(screen.getByRole("button", { name: /Lihat Size Chart/i }));
    expect(screen.getByText(clara.sizeChart.title)).toBeInTheDocument();
    expect(screen.getByText("LD (cm)")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Tutup dialog/i }));
    expect(screen.queryByText(clara.sizeChart.title)).not.toBeInTheDocument();
  });
});
