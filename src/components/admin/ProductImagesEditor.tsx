"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Star, Trash2 } from "lucide-react";
import { ImageUploadButton } from "@/components/admin/ImageUploadButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface EditableProductImage {
  id?: string;
  url: string;
  alt: string;
  colorName: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductImagesEditorProps {
  images: EditableProductImage[];
  onChange: (images: EditableProductImage[]) => void;
  availableColors: string[];
  onError?: (message: string) => void;
}

export function ProductImagesEditor({
  images,
  onChange,
  availableColors,
  onError,
}: ProductImagesEditorProps) {
  const [urlDraft, setUrlDraft] = useState("");

  function appendImage(url: string, alt = "") {
    const next: EditableProductImage[] = [
      ...images,
      {
        url: url.trim(),
        alt,
        colorName: "",
        isPrimary: images.length === 0,
        sortOrder: images.length + 1,
      },
    ];
    onChange(next);
  }

  function handleAddUrl() {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    if (
      !trimmed.startsWith("/") &&
      !trimmed.startsWith("https://") &&
      !trimmed.startsWith("http://")
    ) {
      onError?.("URL foto harus dimulai dengan /, https://, atau http://.");
      return;
    }
    appendImage(trimmed);
    setUrlDraft("");
  }

  function setPrimary(targetIndex: number) {
    onChange(
      images.map((img, index) => ({
        ...img,
        isPrimary: index === targetIndex,
      }))
    );
  }

  function moveImage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    const [moved] = copy.splice(index, 1);
    if (!moved) return;
    copy.splice(target, 0, moved);
    onChange(copy.map((img, idx) => ({ ...img, sortOrder: idx + 1 })));
  }

  function removeImage(index: number) {
    const next = images.filter((_, idx) => idx !== index);
    if (next.length > 0 && !next.some((img) => img.isPrimary)) {
      const first = next[0];
      if (first) {
        next[0] = { ...first, isPrimary: true };
      }
    }
    onChange(next.map((img, idx) => ({ ...img, sortOrder: idx + 1 })));
  }

  return (
    <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-base font-semibold text-[#0F172A]">
            Foto Produk (Rasio 3:4 Disarankan)
          </h2>
          <p className="text-xs text-[#64748B]">
            Unggah langsung ke Cloudinary/R2 atau tempel URL foto. Petakan warna agar
            galeri otomatis berpindah saat swatch diklik.
          </p>
        </div>

        <ImageUploadButton
          folder="products"
          label="Unggah Foto Produk"
          onUploaded={(url, filename) =>
            appendImage(url, filename.replace(/\.[^.]+$/, ""))
          }
          onError={onError}
        />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={urlDraft}
          onChange={(event) => setUrlDraft(event.target.value)}
          placeholder="Atau tempel URL foto (https://... atau /images/...)"
          aria-label="URL foto produk"
        />
        <Button
          type="button"
          variant="outline"
          onClick={handleAddUrl}
          className="shrink-0"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>Tambah URL</span>
        </Button>
      </div>

      {images.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FBFF] p-6 text-center text-sm text-[#64748B]">
          Belum ada foto. Unggah minimal 1 foto produk.
        </div>
      ) : (
        <div className="space-y-3">
          {images.map((image, index) => (
            <div
              key={`${image.id ?? "new"}-${index}`}
              className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FBFF]/60 p-3 sm:flex-row sm:items-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.url}
                alt={image.alt || `Foto produk ${index + 1}`}
                className="h-20 w-15 shrink-0 rounded-lg border border-[#E2E8F0] bg-white object-cover"
              />

              <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                <Input
                  value={image.alt}
                  onChange={(event) =>
                    onChange(
                      images.map((item, idx) =>
                        idx === index ? { ...item, alt: event.target.value } : item
                      )
                    )
                  }
                  placeholder="Teks alt foto"
                  aria-label={`Alt foto ${index + 1}`}
                />
                <input
                  list="product-color-suggestions"
                  value={image.colorName}
                  onChange={(event) =>
                    onChange(
                      images.map((item, idx) =>
                        idx === index
                          ? { ...item, colorName: event.target.value }
                          : item
                      )
                    )
                  }
                  placeholder="Warna terkait (opsional)"
                  aria-label={`Warna foto ${index + 1}`}
                  className="flex min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B] focus-visible:border-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/40"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                <Button
                  type="button"
                  variant={image.isPrimary ? "secondary" : "outline"}
                  size="sm"
                  aria-label={`Jadikan foto ${index + 1} utama`}
                  onClick={() => setPrimary(index)}
                >
                  <Star
                    className="h-3.5 w-3.5"
                    strokeWidth={1.75}
                    fill={image.isPrimary ? "currentColor" : "none"}
                  />
                  <span>{image.isPrimary ? "Utama" : "Pilih Utama"}</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Geser foto ${index + 1} ke atas`}
                  disabled={index === 0}
                  onClick={() => moveImage(index, -1)}
                >
                  <ArrowUp className="h-4 w-4" strokeWidth={1.75} />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Geser foto ${index + 1} ke bawah`}
                  disabled={index === images.length - 1}
                  onClick={() => moveImage(index, 1)}
                >
                  <ArrowDown className="h-4 w-4" strokeWidth={1.75} />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Hapus foto ${index + 1}`}
                  onClick={() => removeImage(index)}
                  className="text-[#B91C1C] hover:bg-[#FEE2E2]/70 hover:text-[#B91C1C]"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                </Button>
              </div>
            </div>
          ))}
          <datalist id="product-color-suggestions">
            {availableColors.map((color) => (
              <option key={color} value={color} />
            ))}
          </datalist>
        </div>
      )}
    </section>
  );
}
