"use client";

import { useCallback, useMemo, useState } from "react";
import {
  extractUniqueColors,
  getVariantStockStatus,
  resolveActiveGalleryImages,
} from "@/lib/domain/catalog";
import { resolveVariantPrice } from "@/lib/domain/pricing";
import type {
  ColorOption,
  ProductDTO,
  ProductImageDTO,
  ProductVariantDTO,
  VariantStockStatus,
} from "@/lib/domain/types";

export interface UseProductVariantsResult {
  colors: ColorOption[];
  selectedColor: string | null;
  variantsForColor: ProductVariantDTO[];
  selectedVariant: ProductVariantDTO | null;
  stockStatus: VariantStockStatus;
  resolvedPrice: number;
  quantity: number;
  orderedImages: ProductImageDTO[];
  activeImageIndex: number;
  setActiveImageIndex: (index: number) => void;
  selectColor: (colorName: string) => void;
  selectVariant: (variantId: string) => void;
  setQuantity: (qty: number) => void;
  incrementQuantity: () => void;
  decrementQuantity: () => void;
}

export function useProductVariants(product: ProductDTO): UseProductVariantsResult {
  const activeVariants = useMemo(
    () => product.variants.filter((variant) => variant.isActive),
    [product.variants]
  );

  const colors = useMemo(() => extractUniqueColors(product), [product]);

  const initialVariant = useMemo(() => {
    const firstInStock = activeVariants.find((variant) => variant.stock > 0);
    return firstInStock ?? activeVariants[0] ?? null;
  }, [activeVariants]);

  const [selectedColor, setSelectedColor] = useState<string | null>(
    initialVariant?.colorName ?? colors[0]?.colorName ?? null
  );
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    initialVariant?.id ?? null
  );
  const [quantity, setQuantityState] = useState<number>(1);
  const [manualImageIndex, setManualImageIndex] = useState<number | null>(null);

  const variantsForColor = useMemo(() => {
    if (!selectedColor) return activeVariants;
    return activeVariants.filter(
      (variant) => variant.colorName.toLowerCase() === selectedColor.toLowerCase()
    );
  }, [activeVariants, selectedColor]);

  const selectedVariant = useMemo(() => {
    if (selectedVariantId) {
      const exact = variantsForColor.find((variant) => variant.id === selectedVariantId);
      if (exact) return exact;
    }
    return variantsForColor.find((variant) => variant.stock > 0) ?? variantsForColor[0] ?? null;
  }, [selectedVariantId, variantsForColor]);

  const gallery = useMemo(
    () => resolveActiveGalleryImages(product.images, selectedColor),
    [product.images, selectedColor]
  );

  const activeImageIndex =
    manualImageIndex !== null &&
    manualImageIndex >= 0 &&
    manualImageIndex < gallery.orderedImages.length
      ? manualImageIndex
      : gallery.activeImageIndex;

  const stockStatus = useMemo(
    () => getVariantStockStatus(selectedVariant?.stock ?? 0),
    [selectedVariant]
  );

  const resolvedPrice = useMemo(
    () => resolveVariantPrice(product.basePrice, selectedVariant?.priceOverride),
    [product.basePrice, selectedVariant]
  );

  const selectColor = useCallback(
    (colorName: string) => {
      setSelectedColor(colorName);
      setManualImageIndex(null);

      const matchingVariants = activeVariants.filter(
        (variant) => variant.colorName.toLowerCase() === colorName.toLowerCase()
      );
      const currentSize = selectedVariant?.sizeLabel;
      const sameSizeInStock = matchingVariants.find(
        (variant) => variant.sizeLabel === currentSize && variant.stock > 0
      );
      const firstAvailable = matchingVariants.find((variant) => variant.stock > 0);
      const nextVariant = sameSizeInStock ?? firstAvailable ?? matchingVariants[0] ?? null;

      setSelectedVariantId(nextVariant?.id ?? null);
      setQuantityState((prev) => {
        const nextMax = Math.max(1, nextVariant?.stock ?? 1);
        return Math.min(prev, nextMax);
      });
    },
    [activeVariants, selectedVariant?.sizeLabel]
  );

  const selectVariant = useCallback(
    (variantId: string) => {
      const target = activeVariants.find((variant) => variant.id === variantId);
      if (!target) return;
      setSelectedVariantId(target.id);
      setSelectedColor(target.colorName);
      setQuantityState((prev) => Math.min(Math.max(1, prev), Math.max(1, target.stock)));
    },
    [activeVariants]
  );

  const setQuantity = useCallback(
    (nextQty: number) => {
      const maxStock = Math.max(1, selectedVariant?.stock ?? 1);
      const clamped = Math.min(maxStock, Math.max(1, Math.floor(nextQty)));
      setQuantityState(clamped);
    },
    [selectedVariant?.stock]
  );

  const incrementQuantity = useCallback(() => {
    setQuantity(quantity + 1);
  }, [quantity, setQuantity]);

  const decrementQuantity = useCallback(() => {
    setQuantity(quantity - 1);
  }, [quantity, setQuantity]);

  return {
    colors,
    selectedColor,
    variantsForColor,
    selectedVariant,
    stockStatus,
    resolvedPrice,
    quantity,
    orderedImages: gallery.orderedImages,
    activeImageIndex,
    setActiveImageIndex: setManualImageIndex,
    selectColor,
    selectVariant,
    setQuantity,
    incrementQuantity,
    decrementQuantity,
  };
}
