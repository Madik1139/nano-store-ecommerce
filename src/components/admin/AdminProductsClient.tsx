"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import {
  deleteProductAction,
  toggleProductActiveAction,
} from "@/actions/admin-inventory-actions";
import { AUDIENCES, STORE_DEFAULTS } from "@/lib/constants";
import { isLowStock } from "@/lib/domain/admin";
import type { ProductDTO } from "@/lib/domain/types";
import { formatIDR } from "@/lib/format";
import type { SizeChartTemplateDTO } from "@/lib/repositories/admin-catalog-repository";
import type { AdminCategoryDTO } from "@/lib/repositories/admin-content-repository";
import { cn } from "@/lib/utils";
import { SizeChartTemplatesClient } from "@/components/admin/SizeChartTemplatesClient";
import { StockQuickEdit } from "@/components/admin/StockQuickEdit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface AdminProductsClientProps {
  initialProducts: ProductDTO[];
  categories: AdminCategoryDTO[];
  sizeChartTemplates: SizeChartTemplateDTO[];
}

export function AdminProductsClient({
  initialProducts,
  categories,
  sizeChartTemplates,
}: AdminProductsClientProps) {
  const [tab, setTab] = useState<"products" | "templates">("products");
  const [products, setProducts] = useState<ProductDTO[]>(initialProducts);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );

  const normalizedQuery = query.trim().toLowerCase();
  const visibleProducts = products.filter((product) => {
    if (categoryFilter !== "ALL" && product.categoryId !== categoryFilter) {
      return false;
    }
    if (!normalizedQuery) return true;
    const haystack = [
      product.name,
      product.slug,
      product.categoryName,
      ...product.variants.map((v) => v.sku),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  function handleStockUpdated(productId: string, variantId: string, newStock: number) {
    setProducts((prev) =>
      prev.map((product) =>
        product.id !== productId
          ? product
          : {
              ...product,
              variants: product.variants.map((variant) =>
                variant.id === variantId ? { ...variant, stock: newStock } : variant
              ),
            }
      )
    );
  }

  async function handleToggleActive(product: ProductDTO) {
    setFeedback(null);
    const result = await toggleProductActiveAction({
      id: product.id,
      isActive: !product.isActive,
    });
    if (!result.ok) {
      setFeedback({ type: "error", text: result.error });
      return;
    }
    setProducts((prev) =>
      prev.map((item) => (item.id === result.data.id ? result.data : item))
    );
    setFeedback({
      type: "ok",
      text: `${result.data.name} ${result.data.isActive ? "diaktifkan" : "dinonaktifkan"}.`,
    });
  }

  async function handleDelete(product: ProductDTO) {
    setFeedback(null);
    const result = await deleteProductAction({ id: product.id });
    if (!result.ok) {
      setFeedback({ type: "error", text: result.error });
      return;
    }
    if (result.data.deleted) {
      setProducts((prev) => prev.filter((item) => item.id !== product.id));
    } else if (result.data.deactivated) {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === product.id ? { ...item, isActive: false } : item
        )
      );
    }
    setFeedback({ type: "ok", text: result.data.message });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0F172A]">
            Manajemen Produk
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Kelola katalog, varian matriks, Quick Stock Edit inline, dan template Size Chart.
          </p>
        </div>

        <Button asChild variant="primary">
          <Link href="/admin/produk/baru">
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            <span>Tambah Produk</span>
          </Link>
        </Button>
      </div>

      {/* Section Tabs */}
      <div className="flex gap-2 border-b border-[#E2E8F0] pb-2">
        <button
          type="button"
          onClick={() => setTab("products")}
          className={cn(
            "min-h-[44px] rounded-xl px-4 text-sm font-semibold transition-colors cursor-pointer",
            tab === "products"
              ? "bg-[#E0F2FE] text-[#0284C7]"
              : "text-[#475569] hover:bg-white hover:text-[#0F172A]"
          )}
        >
          Daftar Produk ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("templates")}
          className={cn(
            "min-h-[44px] rounded-xl px-4 text-sm font-semibold transition-colors cursor-pointer",
            tab === "templates"
              ? "bg-[#E0F2FE] text-[#0284C7]"
              : "text-[#475569] hover:bg-white hover:text-[#0F172A]"
          )}
        >
          Template Size Chart ({sizeChartTemplates.length})
        </button>
      </div>

      {tab === "templates" ? (
        <SizeChartTemplatesClient initialTemplates={sizeChartTemplates} />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                strokeWidth={1.75}
              />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari nama produk, slug, kategori, atau SKU..."
                aria-label="Cari produk admin"
                className="pl-10"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              aria-label="Filter kategori produk"
              className="min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A]"
            >
              <option value="ALL">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {feedback && (
            <div
              role={feedback.type === "error" ? "alert" : "status"}
              className={cn(
                "rounded-xl border px-4 py-3 text-sm font-medium",
                feedback.type === "error"
                  ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
                  : "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]"
              )}
            >
              {feedback.text}
            </div>
          )}

          {visibleProducts.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B]">
              Tidak ada produk yang cocok dengan filter saat ini.
            </div>
          ) : (
            <div className="space-y-3">
              {visibleProducts.map((product) => {
                const primaryImage =
                  product.images.find((img) => img.isPrimary) ?? product.images[0];
                const totalStock = product.variants.reduce(
                  (sum, v) => sum + (v.isActive ? Math.max(0, v.stock) : 0),
                  0
                );
                const lowStockCount = product.variants.filter(
                  (v) => v.isActive && isLowStock(v.stock, STORE_DEFAULTS.LOW_STOCK_THRESHOLD)
                ).length;
                const isExpanded = expandedId === product.id;

                return (
                  <article
                    key={product.id}
                    className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white"
                  >
                    <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-3.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={primaryImage?.url ?? "/logo.png"}
                          alt={product.name}
                          className="h-20 w-15 shrink-0 rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] object-cover"
                        />
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h2 className="truncate font-heading text-sm font-semibold text-[#0F172A] sm:text-base">
                              {product.name}
                            </h2>
                            {!product.isActive && (
                              <Badge variant="neutral">Nonaktif</Badge>
                            )}
                            <Badge variant="new">
                              {product.audience === AUDIENCES.KIDS_GIRL
                                ? "Anak"
                                : "Dewasa"}
                            </Badge>
                            {lowStockCount > 0 && (
                              <Badge variant="warning" className="tabular-nums">
                                {lowStockCount} varian menipis
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-[#64748B]">
                            {product.categoryName} · {product.variants.length} varian ·{" "}
                            <span className="font-semibold tabular-nums text-[#0F172A]">
                              {formatIDR(product.basePrice)}
                            </span>
                            {product.compareAtPrice && (
                              <span className="ml-1.5 line-through tabular-nums text-[#94A3B8]">
                                {formatIDR(product.compareAtPrice)}
                              </span>
                            )}
                          </p>
                          <p className="text-xs tabular-nums text-[#64748B]">
                            Total stok aktif: <strong>{totalStock} pcs</strong>
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedId(isExpanded ? null : product.id)
                          }
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" strokeWidth={1.75} />
                          ) : (
                            <ChevronDown className="h-4 w-4" strokeWidth={1.75} />
                          )}
                          <span>Quick Stock</span>
                        </Button>

                        <Button asChild variant="outline" size="sm">
                          <Link href={`/admin/produk/${product.id}`}>
                            <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                            <span>Edit</span>
                          </Link>
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void handleToggleActive(product)}
                        >
                          {product.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </Button>

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Hapus produk ${product.name}`}
                          onClick={() => void handleDelete(product)}
                          className="text-[#B91C1C] hover:bg-[#FEE2E2]/70"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                        </Button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-[#E2E8F0] bg-[#F8FBFF] p-4">
                        <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white">
                          {product.variants.map((variant) => {
                            const label = `${variant.colorName} ${variant.sizeLabel}${
                              variant.ageLabel ? ` (${variant.ageLabel})` : ""
                            }`;
                            return (
                              <div
                                key={variant.id}
                                className="flex flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                              >
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <span
                                    className="h-4 w-4 shrink-0 rounded-full border border-[#CBD5E1]"
                                    style={{ backgroundColor: variant.colorHex }}
                                    aria-hidden="true"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium text-[#0F172A]">
                                      {label}
                                      {!variant.isActive && (
                                        <span className="ml-2 text-xs text-[#64748B]">
                                          (nonaktif)
                                        </span>
                                      )}
                                    </p>
                                    <p className="text-[11px] tabular-nums text-[#64748B]">
                                      SKU: {variant.sku}
                                    </p>
                                  </div>
                                </div>
                                <StockQuickEdit
                                  variantId={variant.id}
                                  initialStock={variant.stock}
                                  variantLabel={label}
                                  onUpdated={(variantId, newStock) =>
                                    handleStockUpdated(product.id, variantId, newStock)
                                  }
                                />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
