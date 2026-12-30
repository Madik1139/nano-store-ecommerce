"use client";

import { Check, RotateCcw } from "lucide-react";
import { AGE_SHORTCUTS, PRICE_RANGE_PRESETS } from "@/lib/constants";
import type {
  CatalogFilterParams,
  CategoryDTO,
  ColorOption,
} from "@/lib/domain/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface CatalogFiltersProps {
  categories: CategoryDTO[];
  availableColors: ColorOption[];
  filters: CatalogFilterParams;
  activeFilterCount: number;
  onUpdateFilter: (patch: Partial<CatalogFilterParams>) => void;
  onClearFilters: () => void;
  onAfterSelect?: () => void;
}

export function CatalogFilters({
  categories,
  availableColors,
  filters,
  activeFilterCount,
  onUpdateFilter,
  onClearFilters,
  onAfterSelect,
}: CatalogFiltersProps) {
  function apply(patch: Partial<CatalogFilterParams>) {
    onUpdateFilter(patch);
    onAfterSelect?.();
  }

  return (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          Kategori
        </h3>
        <div className="mt-2.5 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => apply({ category: undefined })}
            className={cn(
              "flex min-h-[44px] items-center justify-between rounded-xl px-3 text-left text-sm transition-colors cursor-pointer",
              !filters.category
                ? "bg-[#E0F2FE] font-semibold text-[#0284C7]"
                : "text-[#0F172A] hover:bg-[#F8FBFF]"
            )}
          >
            <span>Semua Kategori</span>
            {!filters.category && <Check className="h-4 w-4" strokeWidth={2} />}
          </button>

          {categories.map((category) => {
            const active = filters.category === category.slug;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => apply({ category: active ? undefined : category.slug })}
                className={cn(
                  "flex min-h-[44px] items-center justify-between rounded-xl px-3 text-left text-sm transition-colors cursor-pointer",
                  active
                    ? "bg-[#E0F2FE] font-semibold text-[#0284C7]"
                    : "text-[#0F172A] hover:bg-[#F8FBFF]"
                )}
              >
                <span>{category.name}</span>
                {active && <Check className="h-4 w-4" strokeWidth={2} />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Age / Size */}
      <div className="border-t border-[#E2E8F0] pt-5">
        <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          Usia &amp; Ukuran
        </h3>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {AGE_SHORTCUTS.map((age) => {
            const active = filters.age === age.id;
            return (
              <button
                key={age.id}
                type="button"
                aria-pressed={active}
                onClick={() => apply({ age: active ? undefined : age.id })}
                className={cn(
                  "flex min-h-[44px] flex-col items-center justify-center rounded-xl border px-2.5 py-2 text-xs transition-colors cursor-pointer",
                  active
                    ? "border-[#0284C7] bg-[#E0F2FE] font-semibold text-[#0284C7]"
                    : "border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#38BDF8]"
                )}
              >
                <span>{age.label}</span>
                <span className="text-[11px] font-normal text-[#64748B]">Size {age.sizeHint}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Swatches */}
      {availableColors.length > 0 && (
        <div className="border-t border-[#E2E8F0] pt-5">
          <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Warna
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {availableColors.map((color) => {
              const active =
                filters.color?.toLowerCase() === color.colorName.toLowerCase();
              return (
                <button
                  key={color.colorName}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    apply({ color: active ? undefined : color.colorName })
                  }
                  className={cn(
                    "inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer",
                    active
                      ? "border-[#0284C7] bg-[#E0F2FE] text-[#0284C7]"
                      : "border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#38BDF8]"
                  )}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-[#CBD5E1]"
                    style={{ backgroundColor: color.colorHex }}
                    aria-hidden="true"
                  />
                  <span>{color.colorName}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div className="border-t border-[#E2E8F0] pt-5">
        <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          Rentang Harga
        </h3>
        <div className="mt-2.5 flex flex-col gap-1.5">
          {PRICE_RANGE_PRESETS.map((preset) => {
            const active =
              filters.minPrice === preset.min && filters.maxPrice === preset.max;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  apply(
                    active
                      ? { minPrice: undefined, maxPrice: undefined }
                      : { minPrice: preset.min, maxPrice: preset.max }
                  )
                }
                className={cn(
                  "flex min-h-[44px] items-center justify-between rounded-xl px-3 text-left text-xs font-medium tabular-nums transition-colors cursor-pointer",
                  active
                    ? "bg-[#E0F2FE] text-[#0284C7]"
                    : "text-[#0F172A] hover:bg-[#F8FBFF]"
                )}
              >
                <span>{preset.label}</span>
                {active && <Check className="h-4 w-4 shrink-0" strokeWidth={2} />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Reset Button */}
      {activeFilterCount > 0 && (
        <div className="border-t border-[#E2E8F0] pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onClearFilters();
              onAfterSelect?.();
            }}
            className="w-full"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            <span>Reset Semua Filter</span>
          </Button>
        </div>
      )}
    </div>
  );
}
