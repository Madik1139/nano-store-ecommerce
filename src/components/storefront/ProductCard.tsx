import Image from "next/image";
import Link from "next/link";
import { STORE_DEFAULTS } from "@/lib/constants";
import { extractUniqueColors, getProductTotalStock } from "@/lib/domain/catalog";
import { calculateDiscountPercent } from "@/lib/domain/pricing";
import type { ProductDTO } from "@/lib/domain/types";
import { formatIDR } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

export interface ProductCardProps {
  product: ProductDTO;
}

export function ProductCard({ product }: ProductCardProps) {
  const sortedImages = [...product.images].sort((a, b) => {
    if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
    return a.sortOrder - b.sortOrder;
  });

  const primaryImage = sortedImages[0];
  const secondaryImage = sortedImages[1];
  const colors = extractUniqueColors(product);
  const visibleColors = colors.slice(0, STORE_DEFAULTS.MAX_CARD_COLOR_DOTS);
  const extraColorCount = Math.max(0, colors.length - STORE_DEFAULTS.MAX_CARD_COLOR_DOTS);
  const discountPercent = calculateDiscountPercent(product.basePrice, product.compareAtPrice);
  const totalStock = getProductTotalStock(product);
  const isSoldOut = totalStock === 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white transition-shadow duration-200 hover:shadow-md">
      <Link
        href={`/produk/${product.slug}`}
        className="flex flex-1 flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#38BDF8]"
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F8FBFF]">
          {primaryImage && (
            <Image
              src={primaryImage.url}
              alt={primaryImage.alt || product.name}
              fill
              sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          )}

          {secondaryImage && !isSoldOut && (
            <Image
              src={secondaryImage.url}
              alt={secondaryImage.alt || product.name}
              fill
              sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
              className="hidden object-cover opacity-0 transition-opacity duration-300 md:block md:group-hover:opacity-100"
            />
          )}

          {/* Top-left Micro Badges */}
          <div className="absolute left-2.5 top-2.5 z-10 flex flex-wrap gap-1.5">
            {discountPercent > 0 && !isSoldOut && (
              <Badge variant="discount" className="tabular-nums">
                -{discountPercent}%
              </Badge>
            )}
            {product.isNewArrival && !isSoldOut && <Badge variant="new">New Arrival</Badge>}
            {product.isBestSeller && !product.isNewArrival && !isSoldOut && (
              <Badge variant="bestseller">Best Seller</Badge>
            )}
          </div>

          {/* Sold-Out Soft Overlay */}
          {isSoldOut && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/65">
              <Badge variant="neutral" className="border border-[#E2E8F0] bg-white px-3 py-1 text-xs">
                Stok Habis
              </Badge>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
          <div>
            <p className="text-[11px] font-medium text-[#64748B]">{product.categoryName}</p>
            <h3 className="mt-1 line-clamp-2 font-heading text-sm font-semibold leading-[1.4] text-[#0F172A] transition-colors group-hover:text-[#0284C7] sm:text-base">
              {product.name}
            </h3>
          </div>

          <div className="mt-3 space-y-2.5">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="font-sans text-sm font-semibold leading-[1.2] tabular-nums text-[#0F172A] sm:text-[15px]">
                {formatIDR(product.basePrice)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.basePrice && (
                <span className="font-sans text-xs tabular-nums text-[#64748B] line-through">
                  {formatIDR(product.compareAtPrice)}
                </span>
              )}
            </div>

            {visibleColors.length > 0 && (
              <div className="flex items-center gap-1.5" aria-label="Pilihan warna tersedia">
                {visibleColors.map((color) => (
                  <span
                    key={color.colorName}
                    title={color.colorName}
                    className="h-3.5 w-3.5 rounded-full border border-[#CBD5E1]"
                    style={{ backgroundColor: color.colorHex }}
                  />
                ))}
                {extraColorCount > 0 && (
                  <span className="text-[11px] font-medium tabular-nums text-[#64748B]">
                    +{extraColorCount}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
