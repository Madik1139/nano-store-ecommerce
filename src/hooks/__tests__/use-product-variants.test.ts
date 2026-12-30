import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useProductVariants } from "@/hooks/use-product-variants";
import { MOCK_PRODUCTS } from "@/lib/repositories/mock-data";

describe("useProductVariants", () => {
  const claraProduct = MOCK_PRODUCTS.find(
    (product) => product.slug === "clara-smocked-floral-midi-dress"
  )!;

  it("selects the first available variant and switches gallery image when changing color", () => {
    const { result } = renderHook(() => useProductVariants(claraProduct));

    expect(result.current.selectedColor).toBe("Sky Blue");
    expect(result.current.activeImageIndex).toBe(0);
    expect(result.current.selectedVariant?.stock).toBeGreaterThan(0);

    act(() => {
      result.current.selectColor("Blossom Pink");
    });

    expect(result.current.selectedColor).toBe("Blossom Pink");
    expect(result.current.activeImageIndex).toBe(1);
    expect(result.current.selectedVariant?.colorName).toBe("Blossom Pink");
  });

  it("clamps quantity within 1..selectedVariant.stock", () => {
    const { result } = renderHook(() => useProductVariants(claraProduct));

    act(() => {
      result.current.selectVariant("var-clara-pink-m"); // stock = 2
    });
    expect(result.current.selectedVariant?.id).toBe("var-clara-pink-m");
    expect(result.current.stockStatus.label).toBe("Sisa 2 pcs");

    act(() => {
      result.current.incrementQuantity();
      result.current.incrementQuantity();
      result.current.incrementQuantity();
    });
    expect(result.current.quantity).toBe(2);

    act(() => {
      result.current.decrementQuantity();
      result.current.decrementQuantity();
    });
    expect(result.current.quantity).toBe(1);
  });
});
