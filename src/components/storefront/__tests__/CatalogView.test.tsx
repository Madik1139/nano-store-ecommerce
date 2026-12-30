import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CatalogView } from "@/components/storefront/CatalogView";
import { extractAvailableColorsFromProducts } from "@/lib/domain/catalog";
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from "@/lib/repositories/mock-data";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  usePathname: () => "/katalog",
  useSearchParams: () => new URLSearchParams(),
}));

describe("CatalogView", () => {
  const availableColors = extractAvailableColorsFromProducts(MOCK_PRODUCTS);

  beforeEach(() => {
    mockPush.mockReset();
  });

  it("renders product cards and updates URL when clicking category filter or changing sort", async () => {
    const user = userEvent.setup();
    render(
      <CatalogView
        products={MOCK_PRODUCTS}
        categories={MOCK_CATEGORIES}
        availableColors={availableColors}
        initialFilters={{ sort: "newest" }}
        showAdultTab={false}
      />
    );

    expect(screen.getByText("Clara Smocked Floral Midi Dress")).toBeInTheDocument();

    // Click Dress category in desktop sidebar
    await user.click(screen.getByRole("button", { name: "Dress" }));
    expect(mockPush).toHaveBeenCalledWith("/katalog?category=dress", { scroll: false });

    // Change desktop sort dropdown
    await user.selectOptions(screen.getByLabelText("Urutkan:"), "price_asc");
    expect(mockPush).toHaveBeenCalledWith("/katalog?sort=price_asc", { scroll: false });
  });

  it("renders friendly empty state with reset action when no products match", async () => {
    const user = userEvent.setup();
    render(
      <CatalogView
        products={[]}
        categories={MOCK_CATEGORIES}
        availableColors={availableColors}
        initialFilters={{ q: "tidak-ada", sort: "newest" }}
        showAdultTab={false}
      />
    );

    expect(screen.getByText("Produk Tidak Ditemukan")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Tampilkan Semua Produk/i }));
    expect(mockPush).toHaveBeenCalledWith("/katalog", { scroll: false });
  });
});
