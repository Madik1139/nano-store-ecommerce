import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProductCard } from "@/components/storefront/ProductCard";
import { MOCK_PRODUCTS } from "@/lib/repositories/mock-data";

describe("ProductCard", () => {
  it("renders title, tabular-nums price, discount badge, and compareAtPrice", () => {
    const clara = MOCK_PRODUCTS.find((p) => p.slug === "clara-smocked-floral-midi-dress")!;
    render(<ProductCard product={clara} />);

    expect(screen.getByText(clara.name)).toBeInTheDocument();
    const price = screen.getByText("Rp 149.000");
    expect(price).toHaveClass("tabular-nums");
    expect(screen.getByText("Rp 185.000")).toBeInTheDocument();
    expect(screen.getByText("-19%")).toBeInTheDocument();
    expect(screen.getByText("New Arrival")).toBeInTheDocument();
  });

  it("caps color swatches at 4 dots and renders +N overflow indicator", () => {
    const alya = MOCK_PRODUCTS.find((p) => p.slug === "alya-pearl-button-knit-cardigan")!;
    render(<ProductCard product={alya} />);

    // Alya has 5 active colors -> 4 dots + "+1"
    expect(screen.getByText("+1")).toBeInTheDocument();
  });

  it("shows sold-out overlay badge when total stock is zero", () => {
    const safa = MOCK_PRODUCTS.find((p) => p.slug === "safa-linen-ribbon-culotte-pants")!;
    render(<ProductCard product={safa} />);

    expect(screen.getByText("Stok Habis")).toBeInTheDocument();
  });
});
