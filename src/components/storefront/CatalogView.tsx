"use client";

import * as React from "react";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { AGE_SHORTCUTS, AUDIENCES, CATALOG_SORT_OPTIONS } from "@/lib/constants";
import type {
  CatalogFilterParams,
  CatalogSortOption,
  CategoryDTO,
  ColorOption,
  ProductDTO,
} from "@/lib/domain/types";
import { useCatalogFilters } from "@/hooks/use-catalog-filters";
import { AudienceSwitcher } from "@/components/storefront/AudienceSwitcher";
import { CatalogFilters } from "@/components/storefront/CatalogFilters";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export interface CatalogViewProps {
  products: ProductDTO[];
  categories: CategoryDTO[];
  availableColors: ColorOption[];
  initialFilters: CatalogFilterParams;
  showAdultTab: boolean;
}

export function CatalogView({
  products,
  categories,
  availableColors,
  initialFilters,
  showAdultTab,
}: CatalogViewProps) {
  const { filters, activeFilterCount, updateFilter, setSort, clearFilters } =
    useCatalogFilters(initialFilters);
  const [searchInput, setSearchInput] = React.useState(filters.q ?? "");
  const [mobileSheetOpen, setMobileSheetOpen] = React.useState(false);

  React.useEffect(() => {
    setSearchInput(filters.q ?? "");
  }, [filters.q]);

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateFilter({ q: searchInput.trim() || undefined });
  }

  const activeCategoryName = categories.find((c) => c.slug === filters.category)?.name;
  const activeAgeLabel = AGE_SHORTCUTS.find((a) => a.id === filters.age)?.label;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header Row */}
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#0284C7]">
            Katalog NANO STORE
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold leading-[1.25] text-[#0F172A] sm:text-[32px]">
            {activeCategoryName ? `Koleksi ${activeCategoryName}` : "Semua Koleksi Anak"}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Menampilkan{" "}
            <span className="font-semibold tabular-nums text-[#0F172A]">{products.length}</span>{" "}
            produk pakaian anak perempuan usia 5–12 tahun.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <AudienceSwitcher
            showAdultTab={showAdultTab}
            activeAudience={filters.audience ?? AUDIENCES.KIDS_GIRL}
            onChange={(audience) => updateFilter({ audience })}
          />

          <form onSubmit={handleSearchSubmit} role="search" className="flex w-full gap-2 sm:w-72">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                strokeWidth={1.75}
              />
              <Input
                id="catalog-search-input"
                name="q"
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Cari model atau bahan..."
                aria-label="Cari di katalog"
                className="bg-white pl-9"
              />
            </div>
            <Button type="submit" variant="secondary" className="shrink-0 px-4">
              Cari
            </Button>
          </form>
        </div>
      </div>

      {/* Mobile Filter & Sort Action Bar (< lg) */}
      <div className="mt-4 flex items-center gap-2.5 lg:hidden">
        <Sheet open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
          <SheetTrigger asChild>
            <Button type="button" variant="outline" className="flex-1 justify-center">
              <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#EC4899] px-1.5 text-[11px] font-bold tabular-nums text-white">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="p-0">
            <SheetHeader>
              <SheetTitle>Filter Koleksi</SheetTitle>
              <SheetDescription>
                Pilih kategori, rentang usia, warna, atau harga yang sesuai.
              </SheetDescription>
            </SheetHeader>
            <div className="overflow-y-auto px-5 py-4">
              <CatalogFilters
                categories={categories}
                availableColors={availableColors}
                filters={filters}
                activeFilterCount={activeFilterCount}
                onUpdateFilter={updateFilter}
                onClearFilters={clearFilters}
                onAfterSelect={() => setMobileSheetOpen(false)}
              />
            </div>
          </SheetContent>
        </Sheet>

        <div className="flex-1">
          <label htmlFor="catalog-sort-mobile" className="sr-only">
            Urutkan produk
          </label>
          <select
            id="catalog-sort-mobile"
            name="sort"
            value={filters.sort ?? "newest"}
            onChange={(event) => setSort(event.target.value as CatalogSortOption)}
            className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm font-medium text-[#0F172A] focus-visible:border-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/40"
          >
            {CATALOG_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Content Layout: Desktop Sidebar + Product Grid */}
      <div className="mt-6 flex items-start gap-8">
        {/* Desktop Sticky Left Sidebar */}
        <aside
          aria-label="Filter produk"
          className="sticky top-24 hidden w-64 shrink-0 rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:block"
        >
          <CatalogFilters
            categories={categories}
            availableColors={availableColors}
            filters={filters}
            activeFilterCount={activeFilterCount}
            onUpdateFilter={updateFilter}
            onClearFilters={clearFilters}
          />
        </aside>

        {/* Right Column */}
        <div className="min-w-0 flex-1">
          {/* Desktop Sort & Active Filter Pills */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {filters.q && (
                <button
                  type="button"
                  onClick={() => updateFilter({ q: undefined })}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#E0F2FE] px-3 text-xs font-medium text-[#0284C7] cursor-pointer"
                >
                  <span>Cari: &ldquo;{filters.q}&rdquo;</span>
                  <X className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              )}
              {activeCategoryName && (
                <button
                  type="button"
                  onClick={() => updateFilter({ category: undefined })}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#E0F2FE] px-3 text-xs font-medium text-[#0284C7] cursor-pointer"
                >
                  <span>{activeCategoryName}</span>
                  <X className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              )}
              {activeAgeLabel && (
                <button
                  type="button"
                  onClick={() => updateFilter({ age: undefined })}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#E0F2FE] px-3 text-xs font-medium text-[#0284C7] cursor-pointer"
                >
                  <span>Usia {activeAgeLabel}</span>
                  <X className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              )}
              {filters.color && (
                <button
                  type="button"
                  onClick={() => updateFilter({ color: undefined })}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#FCE7F3] px-3 text-xs font-medium text-[#BE185D] cursor-pointer"
                >
                  <span>Warna: {filters.color}</span>
                  <X className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              )}
              {filters.tag && (
                <button
                  type="button"
                  onClick={() => updateFilter({ tag: undefined })}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#FCE7F3] px-3 text-xs font-medium text-[#BE185D] cursor-pointer"
                >
                  <span>
                    {filters.tag === "new"
                      ? "New Arrival"
                      : filters.tag === "bestseller"
                        ? "Best Seller"
                        : "Diskon"}
                  </span>
                  <X className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              )}
              {activeFilterCount > 1 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 text-xs font-medium text-[#64748B] hover:text-[#0284C7] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Reset</span>
                </button>
              )}
              {activeFilterCount === 0 && (
                <Badge variant="neutral" className="hidden lg:inline-flex">
                  Semua koleksi aktif
                </Badge>
              )}
            </div>

            <div className="hidden items-center gap-2 lg:flex">
              <label htmlFor="catalog-sort-desktop" className="text-xs font-medium text-[#64748B]">
                Urutkan:
              </label>
              <select
                id="catalog-sort-desktop"
                value={filters.sort ?? "newest"}
                onChange={(event) => setSort(event.target.value as CatalogSortOption)}
                className="min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-3.5 text-sm font-medium text-[#0F172A] focus-visible:border-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/40"
              >
                {CATALOG_SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Product Grid or Empty State */}
          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E2E8F0] bg-white px-6 py-16 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7]">
                <Search className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <h2 className="font-heading text-lg font-semibold text-[#0F172A]">
                Produk Tidak Ditemukan
              </h2>
              <p className="mt-1.5 max-w-md text-sm text-[#64748B]">
                Tidak ada pakaian yang sesuai dengan kombinasi filter atau kata kunci saat ini.
                Coba hapus sebagian filter untuk melihat koleksi lainnya.
              </p>
              <Button type="button" variant="primary" onClick={clearFilters} className="mt-6">
                <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
                <span>Tampilkan Semua Produk</span>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
