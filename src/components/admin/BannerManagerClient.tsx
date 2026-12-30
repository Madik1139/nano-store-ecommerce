"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import {
  deleteBannerAction,
  upsertBannerAction,
} from "@/actions/admin-content-actions";
import type { BannerDTO } from "@/lib/domain/types";
import { ImageUploadButton } from "@/components/admin/ImageUploadButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface BannerManagerClientProps {
  initialBanners: BannerDTO[];
}

export function BannerManagerClient({ initialBanners }: BannerManagerClientProps) {
  const [banners, setBanners] = useState<BannerDTO[]>(initialBanners);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [eyebrow, setEyebrow] = useState("Koleksi Anak Perempuan 5–12 Tahun");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [ctaText, setCtaText] = useState("Belanja Sekarang");
  const [ctaUrl, setCtaUrl] = useState("/katalog");
  const [secondaryCtaText, setSecondaryCtaText] = useState("");
  const [secondaryCtaUrl, setSecondaryCtaUrl] = useState("");
  const [desktopImageUrl, setDesktopImageUrl] = useState("");
  const [mobileImageUrl, setMobileImageUrl] = useState("");
  const [sortOrder, setSortOrder] = useState("1");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );

  function resetForm() {
    setEditingId(undefined);
    setEyebrow("Koleksi Anak Perempuan 5–12 Tahun");
    setTitle("");
    setSubtitle("");
    setCtaText("Belanja Sekarang");
    setCtaUrl("/katalog");
    setSecondaryCtaText("");
    setSecondaryCtaUrl("");
    setDesktopImageUrl("");
    setMobileImageUrl("");
    setSortOrder(String(banners.length + 1));
    setIsActive(true);
  }

  function startEdit(banner: BannerDTO) {
    setEditingId(banner.id);
    setEyebrow(banner.eyebrow);
    setTitle(banner.title);
    setSubtitle(banner.subtitle);
    setCtaText(banner.ctaText);
    setCtaUrl(banner.ctaUrl);
    setSecondaryCtaText(banner.secondaryCtaText ?? "");
    setSecondaryCtaUrl(banner.secondaryCtaUrl ?? "");
    setDesktopImageUrl(banner.desktopImageUrl);
    setMobileImageUrl(banner.mobileImageUrl);
    setSortOrder(String(banner.sortOrder));
    setIsActive(banner.isActive);
    setFeedback(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);

    const result = await upsertBannerAction({
      id: editingId,
      eyebrow: eyebrow.trim() || null,
      title,
      subtitle,
      ctaText,
      ctaUrl,
      secondaryCtaText: secondaryCtaText.trim() || null,
      secondaryCtaUrl: secondaryCtaUrl.trim() || null,
      desktopImageUrl,
      mobileImageUrl: mobileImageUrl.trim() || desktopImageUrl,
      sortOrder: Number.parseInt(sortOrder, 10) || 0,
      isActive,
    });
    setSaving(false);

    if (!result.ok) {
      setFeedback({ type: "error", text: result.error });
      return;
    }

    setBanners((prev) =>
      editingId
        ? prev.map((item) => (item.id === result.data.id ? result.data : item))
        : [...prev, result.data].sort((a, b) => a.sortOrder - b.sortOrder)
    );
    resetForm();
    setFeedback({ type: "ok", text: "Banner hero berhasil disimpan." });
  }

  async function handleDelete(banner: BannerDTO) {
    setFeedback(null);
    const result = await deleteBannerAction({ id: banner.id });
    if (!result.ok) {
      setFeedback({ type: "error", text: result.error });
      return;
    }
    setBanners((prev) => prev.filter((item) => item.id !== banner.id));
    if (editingId === banner.id) resetForm();
    setFeedback({ type: "ok", text: "Banner berhasil dihapus." });
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#0F172A]">
          Manajemen Banner Hero
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Kelola banner utama beranda dengan gambar desktop &amp; mobile terpisah
          (diunggah ke Cloudinary/R2).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-6"
        >
          <h2 className="font-heading text-base font-semibold text-[#0F172A]">
            {editingId ? "Edit Banner" : "Tambah Banner Baru"}
          </h2>

          <div className="space-y-1.5">
            <label htmlFor="bn-eyebrow" className="text-xs font-medium text-[#475569]">
              Label Atas (Eyebrow)
            </label>
            <Input
              id="bn-eyebrow"
              value={eyebrow}
              onChange={(e) => setEyebrow(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="bn-title" className="text-xs font-medium text-[#475569]">
              Judul Utama
            </label>
            <Input
              id="bn-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="bn-subtitle" className="text-xs font-medium text-[#475569]">
              Subjudul
            </label>
            <textarea
              id="bn-subtitle"
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/40"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="bn-cta-text" className="text-xs font-medium text-[#475569]">
                Teks Tombol Utama
              </label>
              <Input
                id="bn-cta-text"
                value={ctaText}
                onChange={(e) => setCtaText(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="bn-cta-url" className="text-xs font-medium text-[#475569]">
                URL Tombol Utama
              </label>
              <Input
                id="bn-cta-url"
                value={ctaUrl}
                onChange={(e) => setCtaUrl(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="bn-sec-text" className="text-xs font-medium text-[#475569]">
                Teks Tombol Kedua (opsional)
              </label>
              <Input
                id="bn-sec-text"
                value={secondaryCtaText}
                onChange={(e) => setSecondaryCtaText(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="bn-sec-url" className="text-xs font-medium text-[#475569]">
                URL Tombol Kedua (opsional)
              </label>
              <Input
                id="bn-sec-url"
                value={secondaryCtaUrl}
                onChange={(e) => setSecondaryCtaUrl(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="bn-desktop" className="text-xs font-medium text-[#475569]">
                Gambar Desktop
              </label>
              <ImageUploadButton
                folder="banners"
                label="Unggah Desktop"
                onUploaded={(url) => setDesktopImageUrl(url)}
                onError={(msg) => setFeedback({ type: "error", text: msg })}
              />
            </div>
            <Input
              id="bn-desktop"
              value={desktopImageUrl}
              onChange={(e) => setDesktopImageUrl(e.target.value)}
              placeholder="https://... atau /images/hero-banner.jpg"
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="bn-mobile" className="text-xs font-medium text-[#475569]">
                Gambar Mobile
              </label>
              <ImageUploadButton
                folder="banners"
                label="Unggah Mobile"
                onUploaded={(url) => setMobileImageUrl(url)}
                onError={(msg) => setFeedback({ type: "error", text: msg })}
              />
            </div>
            <Input
              id="bn-mobile"
              value={mobileImageUrl}
              onChange={(e) => setMobileImageUrl(e.target.value)}
              placeholder="Kosongkan untuk mengikuti gambar desktop"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="w-28 space-y-1">
              <label htmlFor="bn-sort" className="text-xs font-medium text-[#475569]">
                Urutan
              </label>
              <Input
                id="bn-sort"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="tabular-nums"
              />
            </div>
            <label className="inline-flex min-h-[44px] items-center gap-2 text-sm text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-5 w-5 accent-[#0284C7]"
              />
              <span>Aktif di beranda</span>
            </label>
          </div>

          {feedback && (
            <p
              role={feedback.type === "error" ? "alert" : "status"}
              className={
                feedback.type === "error"
                  ? "rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]"
                  : "rounded-xl bg-[#ECFDF5] px-3 py-2 text-xs font-medium text-[#047857]"
              }
            >
              {feedback.text}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" strokeWidth={1.75} />
              )}
              <span>{editingId ? "Simpan Perubahan" : "Simpan Banner"}</span>
            </Button>
            {editingId && (
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
            )}
          </div>
        </form>

        <div className="space-y-4 lg:col-span-6">
          {banners.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B]">
              Belum ada banner hero tersimpan.
            </div>
          ) : (
            banners.map((banner) => (
              <article
                key={banner.id}
                className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white"
              >
                <div className="aspect-[16/7] w-full overflow-hidden bg-[#F8FBFF]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={banner.desktopImageUrl}
                    alt={banner.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-2 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={banner.isActive ? "success" : "neutral"}>
                        {banner.isActive ? "Aktif" : "Nonaktif"}
                      </Badge>
                      <span className="text-xs tabular-nums text-[#64748B]">
                        Urutan #{banner.sortOrder}
                      </span>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => startEdit(banner)}
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Edit</span>
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Hapus banner ${banner.title}`}
                        onClick={() => void handleDelete(banner)}
                        className="text-[#B91C1C] hover:bg-[#FEE2E2]/70"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                      </Button>
                    </div>
                  </div>
                  <h3 className="font-heading text-sm font-semibold text-[#0F172A]">
                    {banner.title}
                  </h3>
                  <p className="text-xs text-[#64748B]">{banner.subtitle}</p>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
