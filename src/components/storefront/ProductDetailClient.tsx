"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { POLICY_TEXT } from "@/lib/constants";
import { calculateDiscountPercent } from "@/lib/domain/pricing";
import type { ProductDTO, StoreConfigDTO } from "@/lib/domain/types";
import { formatIDR, formatWeight } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useProductVariants } from "@/hooks/use-product-variants";
import { useCartStore } from "@/store/cart-store";
import { ProductGallery } from "@/components/storefront/ProductGallery";
import { SizeChartModal } from "@/components/storefront/SizeChartModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface ProductDetailClientProps {
  product: ProductDTO;
  storeConfig: StoreConfigDTO;
}

export function ProductDetailClient({
  product,
  storeConfig,
}: ProductDetailClientProps) {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const openCart = useCartStore((state) => state.openCart);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const {
    colors,
    selectedColor,
    variantsForColor,
    selectedVariant,
    stockStatus,
    resolvedPrice,
    quantity,
    orderedImages,
    activeImageIndex,
    setActiveImageIndex,
    selectColor,
    selectVariant,
    incrementQuantity,
    decrementQuantity,
  } = useProductVariants(product);

  const discountPercent = calculateDiscountPercent(resolvedPrice, product.compareAtPrice);
  const canPurchase = Boolean(selectedVariant && selectedVariant.stock > 0);
  const activeImage = orderedImages[activeImageIndex] ?? orderedImages[0];

  function addCurrentSelectionToCart(mode: "drawer" | "checkout") {
    if (!selectedVariant || selectedVariant.stock <= 0) {
      return;
    }

    const result = addItem({
      variantId: selectedVariant.id,
      productId: product.id,
      slug: product.slug,
      productName: product.name,
      colorName: selectedVariant.colorName,
      colorHex: selectedVariant.colorHex,
      sizeLabel: selectedVariant.sizeLabel,
      ageLabel: selectedVariant.ageLabel,
      price: resolvedPrice,
      compareAtPrice: product.compareAtPrice,
      weightGram: product.weightGram,
      imageUrl: activeImage?.url ?? "/logo.png",
      maxStock: selectedVariant.stock,
      quantity,
    });

    if (result.clamped) {
      setFeedback(`Jumlah disesuaikan dengan sisa stok (${selectedVariant.stock} pcs).`);
    } else {
      setFeedback("Berhasil ditambahkan ke keranjang.");
    }

    if (mode === "checkout") {
      router.push("/checkout");
    } else {
      openCart();
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-5 sm:px-6 sm:pt-7 md:pb-12 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
        <Link href="/" className="hover:text-[#0284C7]">
          Beranda
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        <Link href="/katalog" className="hover:text-[#0284C7]">
          Katalog
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        <Link
          href={`/katalog?category=${encodeURIComponent(product.categorySlug)}`}
          className="hover:text-[#0284C7]"
        >
          {product.categoryName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span className="truncate font-medium text-[#0F172A]">{product.name}</span>
      </nav>

      {/* Main 2-Column PDP Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left: 3:4 Gallery */}
        <div className="lg:col-span-6">
          <ProductGallery
            productName={product.name}
            images={orderedImages}
            activeIndex={activeImageIndex}
            onSelectIndex={setActiveImageIndex}
          />
        </div>

        {/* Right: Product Info & Variant Selector */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral">{product.categoryName}</Badge>
            {product.isNewArrival && <Badge variant="new">New Arrival</Badge>}
            {product.isBestSeller && <Badge variant="bestseller">Best Seller</Badge>}
            {discountPercent > 0 && (
              <Badge variant="discount" className="tabular-nums">
                Hemat {discountPercent}%
              </Badge>
            )}
          </div>

          <h1 className="mt-3 font-heading text-2xl font-bold leading-[1.25] text-[#0F172A] sm:text-[32px]">
            {product.name}
          </h1>

          {/* Price Row */}
          <div className="mt-3 flex flex-wrap items-baseline gap-3">
            <span
              data-testid="pdp-price"
              className="font-sans text-xl font-bold leading-[1.2] tabular-nums text-[#0F172A] sm:text-2xl"
            >
              {formatIDR(resolvedPrice)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > resolvedPrice && (
              <span className="font-sans text-sm tabular-nums text-[#64748B] line-through sm:text-base">
                {formatIDR(product.compareAtPrice)}
              </span>
            )}
          </div>

          {/* Live Stock Status Pill */}
          <div className="mt-3 flex flex-wrap items-center gap-2.5 text-xs">
            <span
              data-testid="pdp-stock-status"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold tabular-nums",
                stockStatus.state === "available" && "bg-[#D1FAE5] text-[#047857]",
                stockStatus.state === "low" && "bg-[#FEF3C7] text-[#B45309]",
                stockStatus.state === "out" && "bg-[#FEE2E2] text-[#B91C1C]"
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  stockStatus.state === "available" && "bg-[#10B981]",
                  stockStatus.state === "low" && "bg-[#F59E0B]",
                  stockStatus.state === "out" && "bg-[#EF4444]"
                )}
              />
              <span>{stockStatus.label}</span>
            </span>

            {selectedVariant && (
              <span className="tabular-nums text-[#64748B]">SKU: {selectedVariant.sku}</span>
            )}
          </div>

          <p className="mt-4 text-sm leading-[1.6] text-[#64748B] sm:text-[15px]">
            {product.description}
          </p>

          <div className="my-6 border-t border-[#E2E8F0]" />

          {/* Color Swatch Selector */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#0F172A]">
                Warna:{" "}
                <strong className="font-semibold text-[#0284C7]">
                  {selectedColor ?? "-"}
                </strong>
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2.5" role="radiogroup" aria-label="Pilih warna">
              {colors.map((color) => {
                const isSelected =
                  selectedColor?.toLowerCase() === color.colorName.toLowerCase();
                return (
                  <button
                    key={color.colorName}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={`Warna ${color.colorName}`}
                    onClick={() => {
                      selectColor(color.colorName);
                      setFeedback(null);
                    }}
                    className={cn(
                      "inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-all cursor-pointer",
                      isSelected
                        ? "border-[#0284C7] bg-[#E0F2FE] text-[#0284C7] ring-2 ring-[#0284C7]/20"
                        : "border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#38BDF8]"
                    )}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-[#CBD5E1]"
                      style={{ backgroundColor: color.colorHex }}
                      aria-hidden="true"
                    />
                    <span>{color.colorName}</span>
                    {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={2.25} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size & Age Selector + Size Chart Modal Trigger */}
          <div className="mt-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-[#0F172A]">
                Ukuran &amp; Usia
              </span>
              <SizeChartModal sizeChart={product.sizeChart} />
            </div>

            <div
              className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
              role="radiogroup"
              aria-label="Pilih ukuran dan usia"
            >
              {variantsForColor.map((variant) => {
                const isSelected = selectedVariant?.id === variant.id;
                const isOutOfStock = variant.stock <= 0;
                const label = variant.ageLabel
                  ? `${variant.sizeLabel} · ${variant.ageLabel}`
                  : variant.sizeLabel;

                return (
                  <button
                    key={variant.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isOutOfStock}
                    onClick={() => {
                      selectVariant(variant.id);
                      setFeedback(null);
                    }}
                    className={cn(
                      "flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-3 py-2 text-center text-xs font-semibold transition-colors",
                      isOutOfStock
                        ? "cursor-not-allowed border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8] line-through"
                        : isSelected
                          ? "cursor-pointer border-[#0284C7] bg-[#E0F2FE] text-[#0284C7]"
                          : "cursor-pointer border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#38BDF8]"
                    )}
                  >
                    <span>{label}</span>
                    {!isOutOfStock && variant.stock <= 3 && (
                      <span className="mt-0.5 text-[10px] font-medium tabular-nums text-[#B45309]">
                        Sisa {variant.stock}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Selector + Desktop CTA Buttons */}
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-[#0F172A]">Jumlah</span>
              <div className="inline-flex items-center rounded-xl border border-[#E2E8F0] bg-white">
                <button
                  type="button"
                  onClick={decrementQuantity}
                  disabled={!canPurchase || quantity <= 1}
                  aria-label="Kurangi jumlah"
                  className="inline-flex h-11 w-11 items-center justify-center text-[#0F172A] hover:text-[#0284C7] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-4 w-4" strokeWidth={2} />
                </button>
                <span
                  data-testid="pdp-quantity"
                  className="min-w-[36px] text-center text-sm font-semibold tabular-nums text-[#0F172A]"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={incrementQuantity}
                  disabled={!canPurchase || quantity >= (selectedVariant?.stock ?? 0)}
                  aria-label="Tambah jumlah"
                  className="inline-flex h-11 w-11 items-center justify-center text-[#0F172A] hover:text-[#0284C7] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
              {selectedVariant && selectedVariant.stock > 0 && (
                <span className="text-xs tabular-nums text-[#64748B]">
                  Stok tersedia: {selectedVariant.stock} pcs
                </span>
              )}
            </div>

            {feedback && (
              <p role="status" className="text-xs font-medium text-[#0284C7]">
                {feedback}
              </p>
            )}

            {/* Desktop CTA Row */}
            <div className="hidden gap-3 md:flex">
              <Button
                type="button"
                variant="outlineSky"
                size="lg"
                disabled={!canPurchase}
                onClick={() => addCurrentSelectionToCart("drawer")}
                className="flex-1"
              >
                <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
                <span>{canPurchase ? "Tambah ke Cart" : "Stok Habis"}</span>
              </Button>
              <Button
                type="button"
                variant="primary"
                size="lg"
                disabled={!canPurchase}
                onClick={() => addCurrentSelectionToCart("checkout")}
                className="flex-1"
              >
                <span>Beli Sekarang</span>
              </Button>
            </div>
          </div>

          {/* Product Details: Material, Care & Return Policy */}
          <div className="mt-8 space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <div>
              <h2 className="flex items-center gap-2 font-heading text-sm font-semibold text-[#0F172A]">
                <Sparkles className="h-4 w-4 text-[#0284C7]" strokeWidth={1.75} />
                <span>Detail Bahan &amp; Perawatan</span>
              </h2>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                  <dt className="w-28 shrink-0 font-medium text-[#64748B]">Bahan</dt>
                  <dd className="text-[#0F172A]">{product.material}</dd>
                </div>
                <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                  <dt className="w-28 shrink-0 font-medium text-[#64748B]">Perawatan</dt>
                  <dd className="text-[#0F172A]">{product.careInstructions}</dd>
                </div>
                <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                  <dt className="w-28 shrink-0 font-medium text-[#64748B]">Berat</dt>
                  <dd className="tabular-nums text-[#0F172A]">{formatWeight(product.weightGram)}</dd>
                </div>
              </dl>
            </div>

            <div className="border-t border-[#E2E8F0] pt-4">
              <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#64748B]">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" strokeWidth={1.75} />
                <span>Dikirim dari {storeConfig.originLabel} dengan pilihan kurir tepercaya.</span>
              </div>
              <div className="mt-2.5 flex items-start gap-2.5 text-xs leading-relaxed text-[#64748B]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#EC4899]" strokeWidth={1.75} />
                <span>
                  {storeConfig.returnPolicyText} {POLICY_TEXT.NO_CANCEL_REMINDER}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA Bar */}
      <div
        data-testid="mobile-sticky-cta"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E2E8F0] bg-white/95 px-4 pt-3 pb-safe backdrop-blur-sm md:hidden"
      >
        <div className="mx-auto flex max-w-lg items-center gap-2.5">
          <Button
            type="button"
            variant="outlineSky"
            disabled={!canPurchase}
            onClick={() => addCurrentSelectionToCart("drawer")}
            className="flex-1"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
            <span>+ Cart</span>
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={!canPurchase}
            onClick={() => addCurrentSelectionToCart("checkout")}
            className="flex-1"
          >
            <span>{canPurchase ? "Beli Sekarang" : "Stok Habis"}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
