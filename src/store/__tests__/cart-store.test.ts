import { beforeEach, describe, expect, it } from "vitest";
import {
  selectCartItemCount,
  selectCartSubtotal,
  useCartStore,
} from "@/store/cart-store";

const SAMPLE_ITEM = {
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
  maxStock: 3,
};

describe("cartStore", () => {
  beforeEach(() => {
    useCartStore.getState().clearCart();
    useCartStore.getState().closeCart();
  });

  it("adds items, merges duplicate variants, and clamps quantity to maxStock", () => {
    const first = useCartStore.getState().addItem({ ...SAMPLE_ITEM, quantity: 2 });
    expect(first).toEqual({ added: true, clamped: false });
    expect(selectCartItemCount(useCartStore.getState().items)).toBe(2);
    expect(selectCartSubtotal(useCartStore.getState().items)).toBe(298000);

    const second = useCartStore.getState().addItem({ ...SAMPLE_ITEM, quantity: 5 });
    expect(second.clamped).toBe(true);
    expect(useCartStore.getState().items[0]?.quantity).toBe(3);
  });

  it("rejects out-of-stock additions", () => {
    const result = useCartStore.getState().addItem({ ...SAMPLE_ITEM, maxStock: 0, quantity: 1 });
    expect(result).toEqual({ added: false, clamped: true });
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it("updates quantity, removes on zero, and toggles drawer state", () => {
    useCartStore.getState().addItem({ ...SAMPLE_ITEM, quantity: 1 });
    useCartStore.getState().updateQuantity(SAMPLE_ITEM.variantId, 10);
    expect(useCartStore.getState().items[0]?.quantity).toBe(3);

    useCartStore.getState().updateQuantity(SAMPLE_ITEM.variantId, 0);
    expect(useCartStore.getState().items).toHaveLength(0);

    useCartStore.getState().openCart();
    expect(useCartStore.getState().isOpen).toBe(true);
    useCartStore.getState().closeCart();
    expect(useCartStore.getState().isOpen).toBe(false);
  });
});
