"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { STORE_DEFAULTS } from "@/lib/constants";

export interface CartItem {
  variantId: string;
  productId: string;
  slug: string;
  productName: string;
  colorName: string;
  colorHex: string;
  sizeLabel: string;
  ageLabel: string | null;
  price: number;
  compareAtPrice: number | null;
  weightGram: number;
  imageUrl: string;
  quantity: number;
  maxStock: number;
}

export type AddCartItemInput = Omit<CartItem, "quantity"> & {
  quantity?: number;
};

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: AddCartItemInput) => { added: boolean; clamped: boolean };
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  setOpen: (open: boolean) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (input) => {
        const maxStock = Math.max(0, Math.floor(input.maxStock));
        if (maxStock <= 0) {
          return { added: false, clamped: true };
        }

        const requestedQty = Math.max(1, Math.floor(input.quantity ?? 1));
        const existing = get().items.find((item) => item.variantId === input.variantId);

        if (existing) {
          const nextQty = Math.min(maxStock, existing.quantity + requestedQty);
          const clamped = existing.quantity + requestedQty > maxStock;
          set({
            items: get().items.map((item) =>
              item.variantId === input.variantId
                ? {
                    ...item,
                    price: input.price,
                    compareAtPrice: input.compareAtPrice,
                    maxStock,
                    quantity: nextQty,
                  }
                : item
            ),
          });
          return { added: nextQty > existing.quantity || !clamped, clamped };
        }

        const safeQty = Math.min(maxStock, requestedQty);
        const clamped = requestedQty > maxStock;
        const nextItem: CartItem = {
          variantId: input.variantId,
          productId: input.productId,
          slug: input.slug,
          productName: input.productName,
          colorName: input.colorName,
          colorHex: input.colorHex,
          sizeLabel: input.sizeLabel,
          ageLabel: input.ageLabel,
          price: input.price,
          compareAtPrice: input.compareAtPrice,
          weightGram: input.weightGram,
          imageUrl: input.imageUrl,
          maxStock,
          quantity: safeQty,
        };

        set({ items: [...get().items, nextItem] });
        return { added: true, clamped };
      },

      updateQuantity: (variantId, quantity) => {
        const nextQty = Math.floor(quantity);
        if (nextQty <= 0) {
          set({ items: get().items.filter((item) => item.variantId !== variantId) });
          return;
        }

        set({
          items: get().items.map((item) => {
            if (item.variantId !== variantId) return item;
            return {
              ...item,
              quantity: Math.min(item.maxStock, nextQty),
            };
          }),
        });
      },

      removeItem: (variantId) => {
        set({ items: get().items.filter((item) => item.variantId !== variantId) });
      },

      clearCart: () => {
        set({ items: [] });
      },

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      setOpen: (open) => set({ isOpen: open }),
    }),
    {
      name: STORE_DEFAULTS.CART_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);

export function selectCartItemCount(items: ReadonlyArray<CartItem>): number {
  return items.reduce((total, item) => total + item.quantity, 0);
}

export function selectCartSubtotal(items: ReadonlyArray<CartItem>): number {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}
