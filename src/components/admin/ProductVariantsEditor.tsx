"use client";

import { useState } from "react";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import type { Audience } from "@/lib/constants";
import { generateVariantMatrixCombinations } from "@/lib/domain/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface EditableProductVariant {
  id?: string;
  sku: string;
  colorName: string;
  colorHex: string;
  sizeLabel: string;
  ageLabel: string;
  priceOverride: string;
  stock: number;
  isActive: boolean;
}

export interface ProductVariantsEditorProps {
  variants: EditableProductVariant[];
  onChange: (variants: EditableProductVariant[]) => void;
  audience: Audience;
  skuPrefix: string;
}

export function ProductVariantsEditor({
  variants,
  onChange,
  audience,
  skuPrefix,
}: ProductVariantsEditorProps) {
  const [colorsDraft, setColorsDraft] = useState("Sky Blue:#7DD3FC, Blossom Pink:#F472B6");
  const [sizesDraft, setSizesDraft] = useState("S, M, L, XL");
  const [defaultStockDraft, setDefaultStockDraft] = useState("5");

  function handleGenerateMatrix() {
    const parsedColors = colorsDraft
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean)
      .map((entry) => {
        const [rawName = "", rawHex = ""] = entry.split(":").map((part) => part.trim());
        return {
          colorName: rawName,
          colorHex: rawHex && /^#[0-9a-fA-F]{6}$/.test(rawHex) ? rawHex : "#38BDF8",
        };
      })
      .filter((color) => color.colorName.length > 0);
    const parsedSizes = sizesDraft
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const existingSkus = new Set(variants.map((v) => v.sku.toUpperCase()));
    const generated = generateVariantMatrixCombinations({
      skuPrefix: skuPrefix || "NS",
      audience,
      colors: parsedColors,
      sizes: parsedSizes,
      defaultStock: Number.parseInt(defaultStockDraft, 10) || 5,
      existingSkus,
    });

    onChange([
      ...variants,
      ...generated.map((row) => ({
        sku: row.sku,
        colorName: row.colorName,
        colorHex: row.colorHex,
        sizeLabel: row.sizeLabel,
        ageLabel: row.ageLabel ?? "",
        priceOverride: "",
        stock: row.stock,
        isActive: true,
      })),
    ]);
  }

  function handleAddEmptyRow() {
    onChange([
      ...variants,
      {
        sku: `${(skuPrefix || "NS").toUpperCase().slice(0, 6)}-${variants.length + 1}`,
        colorName: "",
        colorHex: "#38BDF8",
        sizeLabel: "",
        ageLabel: "",
        priceOverride: "",
        stock: 0,
        isActive: true,
      },
    ]);
  }

  function updateRow(
    index: number,
    patch: Partial<EditableProductVariant>
  ) {
    onChange(
      variants.map((row, idx) => (idx === index ? { ...row, ...patch } : row))
    );
  }

  return (
    <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-base font-semibold text-[#0F172A]">
            Matriks Varian (Warna, Ukuran &amp; Stok)
          </h2>
          <p className="text-xs text-[#64748B]">
            Label usia boleh dikosongkan untuk ukuran dewasa (S/M/L/XL).
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={handleAddEmptyRow}>
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>Tambah 1 Baris</span>
        </Button>
      </div>

      {/* Quick Matrix Generator */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] p-3.5 md:grid-cols-12">
        <div className="md:col-span-5">
          <label className="mb-1 block text-[11px] font-semibold text-[#475569]">
            Daftar Warna (Format: Nama:#HEX, pisah koma)
          </label>
          <Input
            value={colorsDraft}
            onChange={(event) => setColorsDraft(event.target.value)}
            placeholder="Sky Blue:#7DD3FC, Pink:#F472B6"
          />
        </div>
        <div className="md:col-span-3">
          <label className="mb-1 block text-[11px] font-semibold text-[#475569]">
            Ukuran (pisah koma)
          </label>
          <Input
            value={sizesDraft}
            onChange={(event) => setSizesDraft(event.target.value)}
            placeholder="S, M, L, XL"
          />
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-[11px] font-semibold text-[#475569]">
            Stok Awal
          </label>
          <Input
            type="number"
            min={0}
            value={defaultStockDraft}
            onChange={(event) => setDefaultStockDraft(event.target.value)}
            className="tabular-nums"
          />
        </div>
        <div className="flex items-end md:col-span-2">
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={handleGenerateMatrix}
          >
            <Sparkles className="h-4 w-4" strokeWidth={1.75} />
            <span>Buat Matriks</span>
          </Button>
        </div>
      </div>

      {variants.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FBFF] p-6 text-center text-sm text-[#64748B]">
          Belum ada varian. Gunakan generator matriks atau klik Tambah 1 Baris.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
              <tr>
                <th className="py-2 pr-2">SKU</th>
                <th className="py-2 pr-2">Warna</th>
                <th className="py-2 pr-2">Hex</th>
                <th className="py-2 pr-2">Ukuran</th>
                <th className="py-2 pr-2">Usia (opsional)</th>
                <th className="py-2 pr-2">Harga Override</th>
                <th className="py-2 pr-2">Stok</th>
                <th className="py-2 pr-2">Aktif</th>
                <th className="py-2 text-right">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {variants.map((variant, index) => (
                <tr key={`${variant.id ?? "new"}-${index}`}>
                  <td className="py-2 pr-2">
                    <Input
                      value={variant.sku}
                      onChange={(e) => updateRow(index, { sku: e.target.value })}
                      aria-label={`SKU varian ${index + 1}`}
                      className="min-w-[120px] uppercase tabular-nums"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      value={variant.colorName}
                      onChange={(e) => updateRow(index, { colorName: e.target.value })}
                      aria-label={`Warna varian ${index + 1}`}
                      className="min-w-[110px]"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={
                          /^#[0-9a-fA-F]{6}$/.test(variant.colorHex)
                            ? variant.colorHex
                            : "#38BDF8"
                        }
                        onChange={(e) => updateRow(index, { colorHex: e.target.value })}
                        aria-label={`Picker warna varian ${index + 1}`}
                        className="h-10 w-10 shrink-0 cursor-pointer rounded-lg border border-[#E2E8F0] bg-white p-0.5"
                      />
                      <Input
                        value={variant.colorHex}
                        onChange={(e) => updateRow(index, { colorHex: e.target.value })}
                        aria-label={`Hex varian ${index + 1}`}
                        className="w-[90px] uppercase tabular-nums"
                      />
                    </div>
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      value={variant.sizeLabel}
                      onChange={(e) => updateRow(index, { sizeLabel: e.target.value })}
                      aria-label={`Ukuran varian ${index + 1}`}
                      className="w-[74px]"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      value={variant.ageLabel}
                      onChange={(e) => updateRow(index, { ageLabel: e.target.value })}
                      placeholder="Mis. 7–8 Thn"
                      aria-label={`Label usia varian ${index + 1}`}
                      className="w-[100px]"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      type="number"
                      min={0}
                      value={variant.priceOverride}
                      onChange={(e) =>
                        updateRow(index, { priceOverride: e.target.value })
                      }
                      placeholder="Default"
                      aria-label={`Harga override varian ${index + 1}`}
                      className="w-[104px] tabular-nums"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <Input
                      type="number"
                      min={0}
                      value={variant.stock}
                      onChange={(e) =>
                        updateRow(index, {
                          stock: Math.max(0, Number.parseInt(e.target.value, 10) || 0),
                        })
                      }
                      aria-label={`Stok varian ${index + 1}`}
                      className="w-[76px] tabular-nums"
                    />
                  </td>
                  <td className="py-2 pr-2 text-center">
                    <input
                      type="checkbox"
                      checked={variant.isActive}
                      onChange={(e) => updateRow(index, { isActive: e.target.checked })}
                      aria-label={`Aktifkan varian ${index + 1}`}
                      className="h-5 w-5 accent-[#0284C7] cursor-pointer"
                    />
                  </td>
                  <td className="py-2 text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Hapus varian ${index + 1}`}
                      onClick={() =>
                        onChange(variants.filter((_, idx) => idx !== index))
                      }
                      className="text-[#B91C1C] hover:bg-[#FEE2E2]/70 hover:text-[#B91C1C]"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
