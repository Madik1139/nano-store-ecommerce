"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { upsertProductAction } from "@/actions/admin-inventory-actions";
import { AUDIENCES, STORE_DEFAULTS, type Audience } from "@/lib/constants";
import { slugify } from "@/lib/domain/admin";
import type { ProductDTO, SizeChartData } from "@/lib/domain/types";
import type { SizeChartTemplateDTO } from "@/lib/repositories/admin-catalog-repository";
import type { AdminCategoryDTO } from "@/lib/repositories/admin-content-repository";
import {
  ProductImagesEditor,
  type EditableProductImage,
} from "@/components/admin/ProductImagesEditor";
import {
  ProductVariantsEditor,
  type EditableProductVariant,
} from "@/components/admin/ProductVariantsEditor";
import { SizeChartEditor } from "@/components/admin/SizeChartEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface ProductFormClientProps {
  initialProduct?: ProductDTO | null;
  categories: AdminCategoryDTO[];
  sizeChartTemplates: SizeChartTemplateDTO[];
}

const DEFAULT_SIZE_CHART: SizeChartData = {
  title: "Panduan Ukuran Anak (5–12 Tahun)",
  note: "Toleransi jahitan ±1–2 cm.",
  headers: ["Ukuran", "Usia", "LD (cm)", "PB (cm)"],
  rows: [
    ["S", "5–6 Thn", "68", "66"],
    ["M", "7–8 Thn", "74", "74"],
    ["L", "9–10 Thn", "80", "82"],
    ["XL", "11–12 Thn", "86", "90"],
  ],
};

export function ProductFormClient({
  initialProduct,
  categories,
  sizeChartTemplates,
}: ProductFormClientProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct?.id);

  const [name, setName] = useState(initialProduct?.name ?? "");
  const [slug, setSlug] = useState(initialProduct?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [audience, setAudience] = useState<Audience>(
    initialProduct?.audience ?? AUDIENCES.KIDS_GIRL
  );
  const [categoryId, setCategoryId] = useState(
    initialProduct?.categoryId ?? categories[0]?.id ?? ""
  );
  const [basePrice, setBasePrice] = useState(
    initialProduct ? String(initialProduct.basePrice) : ""
  );
  const [compareAtPrice, setCompareAtPrice] = useState(
    initialProduct?.compareAtPrice ? String(initialProduct.compareAtPrice) : ""
  );
  const [weightGram, setWeightGram] = useState(
    String(initialProduct?.weightGram ?? STORE_DEFAULTS.DEFAULT_WEIGHT_GRAM)
  );
  const [description, setDescription] = useState(initialProduct?.description ?? "");
  const [material, setMaterial] = useState(initialProduct?.material ?? "");
  const [careInstructions, setCareInstructions] = useState(
    initialProduct?.careInstructions ??
      "Cuci lembut dengan air dingin, hindari pemutih, setrika suhu sedang."
  );
  const [isFeatured, setIsFeatured] = useState(initialProduct?.isFeatured ?? false);
  const [isNewArrival, setIsNewArrival] = useState(initialProduct?.isNewArrival ?? true);
  const [isBestSeller, setIsBestSeller] = useState(initialProduct?.isBestSeller ?? false);
  const [isActive, setIsActive] = useState(initialProduct?.isActive ?? true);

  const [images, setImages] = useState<EditableProductImage[]>(
    initialProduct
      ? initialProduct.images.map((img) => ({
          id: img.id,
          url: img.url,
          alt: img.alt,
          colorName: img.colorName ?? "",
          isPrimary: img.isPrimary,
          sortOrder: img.sortOrder,
        }))
      : []
  );

  const [variants, setVariants] = useState<EditableProductVariant[]>(
    initialProduct
      ? initialProduct.variants.map((v) => ({
          id: v.id,
          sku: v.sku,
          colorName: v.colorName,
          colorHex: v.colorHex,
          sizeLabel: v.sizeLabel,
          ageLabel: v.ageLabel ?? "",
          priceOverride: v.priceOverride !== null ? String(v.priceOverride) : "",
          stock: v.stock,
          isActive: v.isActive,
        }))
      : []
  );

  const [sizeChart, setSizeChart] = useState<SizeChartData>(
    initialProduct?.sizeChart ?? DEFAULT_SIZE_CHART
  );

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );

  const availableColors = [...new Set(variants.map((v) => v.colorName.trim()).filter(Boolean))];
  const filteredCategories = categories.filter((c) => c.audience === audience);
  const selectableCategories =
    filteredCategories.length > 0 ? filteredCategories : categories;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);

    const result = await upsertProductAction({
      id: initialProduct?.id,
      name,
      slug,
      description,
      material,
      careInstructions,
      audience,
      categoryId,
      basePrice: Number(basePrice),
      compareAtPrice: compareAtPrice.trim() ? Number(compareAtPrice) : null,
      weightGram: Number(weightGram),
      sizeChart,
      isFeatured,
      isNewArrival,
      isBestSeller,
      isActive,
      images: images.map((img, index) => ({
        id: img.id,
        url: img.url,
        alt: img.alt,
        colorName: img.colorName.trim() || null,
        isPrimary: img.isPrimary,
        sortOrder: index + 1,
      })),
      variants: variants.map((v) => ({
        id: v.id,
        sku: v.sku.trim().toUpperCase(),
        colorName: v.colorName.trim(),
        colorHex: v.colorHex.trim(),
        sizeLabel: v.sizeLabel.trim(),
        ageLabel: v.ageLabel.trim() || null,
        priceOverride: v.priceOverride.trim() ? Number(v.priceOverride) : null,
        stock: v.stock,
        isActive: v.isActive,
      })),
    });

    setSaving(false);

    if (!result.ok) {
      setFeedback({ type: "error", text: result.error });
      return;
    }

    setFeedback({ type: "ok", text: "Produk berhasil disimpan." });
    router.push("/admin/produk");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-1">
            <Link href="/admin/produk">
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
              <span>Kembali ke Daftar Produk</span>
            </Link>
          </Button>
          <h1 className="font-heading text-2xl font-bold text-[#0F172A]">
            {isEditing ? "Edit Produk" : "Tambah Produk Baru"}
          </h1>
        </div>

        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" strokeWidth={1.75} />
          )}
          <span>{saving ? "Menyimpan..." : "Simpan Produk"}</span>
        </Button>
      </div>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={
            feedback.type === "error"
              ? "rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#B91C1C]"
              : "rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-sm font-medium text-[#047857]"
          }
        >
          {feedback.text}
        </div>
      )}

      {/* Basic Info */}
      <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
        <h2 className="font-heading text-base font-semibold text-[#0F172A]">
          Informasi Dasar Produk
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="prod-name" className="text-xs font-medium text-[#475569]">
              Nama Produk
            </label>
            <Input
              id="prod-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (!slugTouched) {
                  setSlug(slugify(event.target.value));
                }
              }}
              placeholder="Mis. Clara Smocked Floral Midi Dress"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prod-slug" className="text-xs font-medium text-[#475569]">
              Slug URL
            </label>
            <Input
              id="prod-slug"
              value={slug}
              onChange={(event) => {
                setSlugTouched(true);
                setSlug(slugify(event.target.value));
              }}
              placeholder="clara-smocked-floral-midi-dress"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prod-audience" className="text-xs font-medium text-[#475569]">
              Segmen Audiens
            </label>
            <select
              id="prod-audience"
              value={audience}
              onChange={(event) => setAudience(event.target.value as Audience)}
              className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A]"
            >
              <option value={AUDIENCES.KIDS_GIRL}>Anak Perempuan (5–12 Thn)</option>
              <option value={AUDIENCES.WOMEN_ADULT}>Dewasa (Women)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prod-category" className="text-xs font-medium text-[#475569]">
              Kategori
            </label>
            <select
              id="prod-category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A]"
              required
            >
              {selectableCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="prod-price" className="text-xs font-medium text-[#475569]">
              Harga Jual (Rp)
            </label>
            <Input
              id="prod-price"
              type="number"
              min={1000}
              value={basePrice}
              onChange={(event) => setBasePrice(event.target.value)}
              placeholder="149000"
              className="tabular-nums"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="prod-compare" className="text-xs font-medium text-[#475569]">
              Harga Coret / Normal (Opsional)
            </label>
            <Input
              id="prod-compare"
              type="number"
              min={0}
              value={compareAtPrice}
              onChange={(event) => setCompareAtPrice(event.target.value)}
              placeholder="185000"
              className="tabular-nums"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="prod-weight" className="text-xs font-medium text-[#475569]">
              Berat Pengiriman (gram)
            </label>
            <Input
              id="prod-weight"
              type="number"
              min={50}
              value={weightGram}
              onChange={(event) => setWeightGram(event.target.value)}
              className="tabular-nums"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="prod-desc" className="text-xs font-medium text-[#475569]">
            Deskripsi Produk
          </label>
          <textarea
            id="prod-desc"
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/40"
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="prod-material" className="text-xs font-medium text-[#475569]">
              Bahan
            </label>
            <Input
              id="prod-material"
              value={material}
              onChange={(event) => setMaterial(event.target.value)}
              placeholder="100% Katun Jepang Premium"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="prod-care" className="text-xs font-medium text-[#475569]">
              Panduan Perawatan
            </label>
            <Input
              id="prod-care"
              value={careInstructions}
              onChange={(event) => setCareInstructions(event.target.value)}
              required
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-5 pt-1 text-sm text-[#0F172A]">
          <label className="inline-flex min-h-[44px] items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-5 w-5 accent-[#0284C7]"
            />
            <span>Aktif (tampil di toko)</span>
          </label>
          <label className="inline-flex min-h-[44px] items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isNewArrival}
              onChange={(e) => setIsNewArrival(e.target.checked)}
              className="h-5 w-5 accent-[#0284C7]"
            />
            <span>New Arrival</span>
          </label>
          <label className="inline-flex min-h-[44px] items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isBestSeller}
              onChange={(e) => setIsBestSeller(e.target.checked)}
              className="h-5 w-5 accent-[#0284C7]"
            />
            <span>Best Seller</span>
          </label>
          <label className="inline-flex min-h-[44px] items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-5 w-5 accent-[#0284C7]"
            />
            <span>Pilihan Unggulan</span>
          </label>
        </div>
      </section>

      <ProductImagesEditor
        images={images}
        onChange={setImages}
        availableColors={availableColors}
        onError={(msg) => setFeedback({ type: "error", text: msg })}
      />

      <ProductVariantsEditor
        variants={variants}
        onChange={setVariants}
        audience={audience}
        skuPrefix={slug.replace(/[^a-zA-Z0-9]/g, "").slice(0, 5) || "NS"}
      />

      <SizeChartEditor
        sizeChart={sizeChart}
        onChange={setSizeChart}
        templates={sizeChartTemplates}
      />
    </form>
  );
}
