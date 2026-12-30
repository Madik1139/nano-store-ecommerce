"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import {
  deleteCategoryAction,
  upsertCategoryAction,
} from "@/actions/admin-content-actions";
import { AUDIENCES, type Audience } from "@/lib/constants";
import { slugify } from "@/lib/domain/admin";
import type { AdminCategoryDTO } from "@/lib/repositories/admin-content-repository";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface CategoryManagerClientProps {
  initialCategories: AdminCategoryDTO[];
}

export function CategoryManagerClient({
  initialCategories,
}: CategoryManagerClientProps) {
  const [categories, setCategories] = useState<AdminCategoryDTO[]>(initialCategories);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [audience, setAudience] = useState<Audience>(AUDIENCES.KIDS_GIRL);
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState("1");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );

  function resetForm() {
    setEditingId(undefined);
    setName("");
    setSlug("");
    setSlugTouched(false);
    setAudience(AUDIENCES.KIDS_GIRL);
    setDescription("");
    setSortOrder(String(categories.length + 1));
    setIsActive(true);
  }

  function startEdit(cat: AdminCategoryDTO) {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setSlugTouched(true);
    setAudience(cat.audience);
    setDescription(cat.description ?? "");
    setSortOrder(String(cat.sortOrder));
    setIsActive(cat.isActive);
    setFeedback(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);

    const result = await upsertCategoryAction({
      id: editingId,
      name,
      slug,
      description: description.trim() || null,
      audience,
      sortOrder: Number.parseInt(sortOrder, 10) || 0,
      isActive,
    });
    setSaving(false);

    if (!result.ok) {
      setFeedback({ type: "error", text: result.error });
      return;
    }

    setCategories((prev) =>
      editingId
        ? prev.map((c) => (c.id === result.data.id ? result.data : c))
        : [...prev, result.data].sort((a, b) => a.sortOrder - b.sortOrder)
    );
    resetForm();
    setFeedback({ type: "ok", text: "Kategori berhasil disimpan." });
  }

  async function handleDelete(cat: AdminCategoryDTO) {
    setFeedback(null);
    const result = await deleteCategoryAction({ id: cat.id });
    if (!result.ok) {
      setFeedback({ type: "error", text: result.error });
      return;
    }
    setCategories((prev) => prev.filter((item) => item.id !== cat.id));
    if (editingId === cat.id) resetForm();
    setFeedback({ type: "ok", text: `Kategori "${cat.name}" berhasil dihapus.` });
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#0F172A]">
          Manajemen Kategori
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Atur kategori pakaian anak perempuan (KIDS_GIRL) maupun ekspansi dewasa
          (WOMEN_ADULT).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5"
        >
          <h2 className="font-heading text-base font-semibold text-[#0F172A]">
            {editingId ? "Edit Kategori" : "Tambah Kategori Baru"}
          </h2>

          <div className="space-y-1.5">
            <label htmlFor="cat-name" className="text-xs font-medium text-[#475569]">
              Nama Kategori
            </label>
            <Input
              id="cat-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (!slugTouched) setSlug(slugify(event.target.value));
              }}
              placeholder="Mis. Dress"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cat-slug" className="text-xs font-medium text-[#475569]">
              Slug URL
            </label>
            <Input
              id="cat-slug"
              value={slug}
              onChange={(event) => {
                setSlugTouched(true);
                setSlug(slugify(event.target.value));
              }}
              placeholder="dress"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="cat-audience" className="text-xs font-medium text-[#475569]">
                Segmen
              </label>
              <select
                id="cat-audience"
                value={audience}
                onChange={(event) => setAudience(event.target.value as Audience)}
                className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A]"
              >
                <option value={AUDIENCES.KIDS_GIRL}>Anak (KIDS_GIRL)</option>
                <option value={AUDIENCES.WOMEN_ADULT}>Dewasa (WOMEN_ADULT)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cat-sort" className="text-xs font-medium text-[#475569]">
                Urutan
              </label>
              <Input
                id="cat-sort"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                className="tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cat-desc" className="text-xs font-medium text-[#475569]">
              Deskripsi Singkat (opsional)
            </label>
            <Input
              id="cat-desc"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Deskripsi untuk halaman katalog"
            />
          </div>

          <label className="inline-flex min-h-[44px] items-center gap-2 text-sm text-[#0F172A] cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
              className="h-5 w-5 accent-[#0284C7]"
            />
            <span>Kategori aktif di toko</span>
          </label>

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
              <span>{editingId ? "Simpan Perubahan" : "Simpan Kategori"}</span>
            </Button>
            {editingId && (
              <Button type="button" variant="outline" onClick={resetForm}>
                Batal
              </Button>
            )}
          </div>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {categories.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B]">
              Belum ada kategori. Tambahkan kategori pertama di sebelah kiri.
            </div>
          ) : (
            categories.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-heading text-sm font-semibold text-[#0F172A]">
                      {cat.name}
                    </h3>
                    <Badge variant={cat.audience === AUDIENCES.KIDS_GIRL ? "new" : "softPink"}>
                      {cat.audience === AUDIENCES.KIDS_GIRL ? "Anak" : "Dewasa"}
                    </Badge>
                    {!cat.isActive && <Badge variant="neutral">Nonaktif</Badge>}
                  </div>
                  <p className="text-xs text-[#64748B]">
                    /{cat.slug} · Urutan <span className="tabular-nums">{cat.sortOrder}</span>{" "}
                    · <span className="tabular-nums">{cat.productCount}</span> produk
                  </p>
                </div>

                <div className="flex items-center gap-1.5 sm:shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => startEdit(cat)}
                  >
                    <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Edit</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Hapus kategori ${cat.name}`}
                    onClick={() => void handleDelete(cat)}
                    className="text-[#B91C1C] hover:bg-[#FEE2E2]/70"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
