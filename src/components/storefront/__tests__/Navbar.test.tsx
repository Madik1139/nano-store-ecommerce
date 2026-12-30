import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Navbar } from "@/components/storefront/Navbar";
import { MOCK_CATEGORIES } from "@/lib/repositories/mock-data";
import { useCartStore } from "@/store/cart-store";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  usePathname: () => "/",
}));

describe("Navbar", () => {
  beforeEach(() => {
    mockPush.mockReset();
    useCartStore.getState().clearCart();
    useCartStore.getState().closeCart();
  });

  it("renders brand logo, navigation links, cart count badge, and submits search", async () => {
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
      maxStock: 5,
      quantity: 2,
    });

    render(<Navbar categories={MOCK_CATEGORIES} />);

    expect(screen.getByText("NANO STORE")).toBeInTheDocument();
    const badge = screen.getByTestId("cart-badge-count");
    expect(badge).toHaveTextContent("2");
    expect(badge).toHaveClass("tabular-nums");

    const searchInput = screen.getByLabelText("Cari nama produk atau bahan");
    await user.type(searchInput, "gingham{Enter}");
    expect(mockPush).toHaveBeenCalledWith("/katalog?q=gingham");

    await user.click(screen.getByRole("button", { name: /Buka keranjang belanja/i }));
    expect(useCartStore.getState().isOpen).toBe(true);
    expect(screen.queryByRole("link", { name: /Panel Admin/i })).toBeNull();
  });

  it("shows Panel Admin link only when isAdmin is true", () => {
    render(<Navbar categories={MOCK_CATEGORIES} isAdmin />);

    const adminLink = screen.getByRole("link", { name: /Panel Admin/i });
    expect(adminLink).toHaveAttribute("href", "/admin");
  });
});
