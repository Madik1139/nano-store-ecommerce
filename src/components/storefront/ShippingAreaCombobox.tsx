"use client";

import { useState } from "react";
import { Loader2, MapPin, Search, X } from "lucide-react";
import type { ShippingArea } from "@/lib/adapters/shipping/types";
import { useShippingAreaSearch } from "@/hooks/use-shipping-lookup";
import { Input } from "@/components/ui/input";

export interface ShippingAreaComboboxProps {
  id?: string;
  selectedId: string;
  selectedLabel: string;
  onSelect: (area: ShippingArea) => void;
  onClear: () => void;
  placeholder?: string;
}

export function ShippingAreaCombobox({
  id = "destination-search",
  selectedId,
  selectedLabel,
  onSelect,
  onClear,
  placeholder = "Cari kecamatan, kelurahan, atau kota (min. 3 huruf)...",
}: ShippingAreaComboboxProps) {
  const { query, setQuery, results, isLoading, error, reset } =
    useShippingAreaSearch();
  const [isOpen, setIsOpen] = useState(false);

  if (selectedId && selectedLabel) {
    return (
      <div className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-[#0284C7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm text-[#0F172A]">
        <div className="flex min-w-0 items-start gap-2">
          <MapPin
            className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]"
            strokeWidth={1.75}
          />
          <span className="break-words text-sm leading-snug">{selectedLabel}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            reset();
            onClear();
          }}
          aria-label="Ubah kecamatan tujuan"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#E0F2FE] hover:text-[#0284C7] cursor-pointer"
        >
          <X className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
          strokeWidth={1.75}
        />
        <Input
          id={id}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          autoComplete="off"
          aria-expanded={isOpen && (results.length > 0 || isLoading || Boolean(error))}
          className="pl-10 pr-10"
        />
        {isLoading && (
          <Loader2
            className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#0284C7]"
            aria-label="Mencari wilayah"
          />
        )}
      </div>

      {isOpen && query.trim().length > 0 && query.trim().length < 3 && (
        <p className="mt-1.5 text-xs text-[#64748B]">
          Ketik minimal 3 huruf untuk menampilkan daftar kecamatan/kota.
        </p>
      )}

      {error && (
        <p role="alert" className="mt-1.5 text-xs text-[#EF4444]">
          {error}
        </p>
      )}

      {isOpen && !isLoading && !error && query.trim().length >= 3 && results.length === 0 && (
        <div className="mt-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-3 text-xs text-[#64748B]">
          Wilayah tidak ditemukan. Coba gunakan nama kecamatan atau kota lain.
        </div>
      )}

      {isOpen && results.length > 0 && (
        <ul
          role="listbox"
          aria-label="Daftar kecamatan tujuan"
          className="absolute z-30 mt-1.5 max-h-64 w-full overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white py-1 shadow-lg"
        >
          {results.map((area) => (
            <li key={area.id}>
              <button
                type="button"
                role="option"
                aria-selected={false}
                onClick={() => {
                  onSelect(area);
                  setIsOpen(false);
                  reset();
                }}
                className="flex min-h-[44px] w-full items-start gap-2.5 px-3.5 py-2.5 text-left text-sm text-[#0F172A] transition-colors hover:bg-[#E0F2FE]/60 cursor-pointer"
              >
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]"
                  strokeWidth={1.75}
                />
                <span className="leading-snug">{area.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
