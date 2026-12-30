"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import {
  deleteSizeChartTemplateAction,
  upsertSizeChartTemplateAction,
} from "@/actions/admin-inventory-actions";
import { AUDIENCES, type Audience } from "@/lib/constants";
import type { SizeChartTemplateDTO } from "@/lib/repositories/admin-catalog-repository";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface SizeChartTemplatesClientProps {
  initialTemplates: SizeChartTemplateDTO[];
}

function rowsToTextarea(rows: string[][]): string {
  return rows.map((row) => row.join(", ")).join("\n");
}

function textareaToRows(raw: string): string[][] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split(",").map((cell) => cell.trim()));
}

export function SizeChartTemplatesClient({
  initialTemplates,
}: SizeChartTemplatesClientProps) {
  const [templates, setTemplates] = useState<SizeChartTemplateDTO[]>(initialTemplates);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState("");
  const [audience, setAudience] = useState<Audience>(AUDIENCES.KIDS_GIRL);
  const [headersText, setHeadersText] = useState("Ukuran, Usia, LD (cm), PB (cm)");
  const [rowsText, setRowsText] = useState("S, 5–6 Thn, 68, 66\nM, 7–8 Thn, 74, 74");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );

  function resetForm() {
    setEditingId(undefined);
    setName("");
    setAudience(AUDIENCES.KIDS_GIRL);
    setHeadersText("Ukuran, Usia, LD (cm), PB (cm)");
    setRowsText("S, 5–6 Thn, 68, 66\nM, 7–8 Thn, 74, 74");
  }

  function startEdit(tpl: SizeChartTemplateDTO) {
    setEditingId(tpl.id);
    setName(tpl.name);
    setAudience(tpl.audience);
    setHeadersText(tpl.headers.join(", "));
    setRowsText(rowsToTextarea(tpl.rows));
    setFeedback(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);

    const headers = headersText
      .split(",")
      .map((h) => h.trim())
      .filter(Boolean);
    const rows = textareaToRows(rowsText);

    const result = await upsertSizeChartTemplateAction({
      id: editingId,
      name,
      audience,
      headers,
      rows,
    });
    setSaving(false);

    if (!result.ok) {
      setFeedback({ type: "error", text: result.error });
      return;
    }

    setTemplates((prev) =>
      editingId
        ? prev.map((tpl) => (tpl.id === result.data.id ? result.data : tpl))
        : [...prev, result.data]
    );
    resetForm();
    setFeedback({ type: "ok", text: "Template Size Chart berhasil disimpan." });
  }

  async function handleDelete(id: string) {
    setFeedback(null);
    const result = await deleteSizeChartTemplateAction({ id });
    if (!result.ok) {
      setFeedback({ type: "error", text: result.error });
      return;
    }
    setTemplates((prev) => prev.filter((tpl) => tpl.id !== id));
    if (editingId === id) resetForm();
    setFeedback({ type: "ok", text: "Template berhasil dihapus." });
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 lg:col-span-5"
      >
        <h2 className="font-heading text-base font-semibold text-[#0F172A]">
          {editingId ? "Edit Template Size Chart" : "Tambah Template Size Chart"}
        </h2>

        <div className="space-y-1.5">
          <label htmlFor="tpl-name" className="text-xs font-medium text-[#475569]">
            Nama Template
          </label>
          <Input
            id="tpl-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Mis. Dress Anak (5–12 Thn)"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="tpl-audience" className="text-xs font-medium text-[#475569]">
            Segmen
          </label>
          <select
            id="tpl-audience"
            value={audience}
            onChange={(e) => setAudience(e.target.value as Audience)}
            className="min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A]"
          >
            <option value={AUDIENCES.KIDS_GIRL}>Anak Perempuan (5–12 Thn)</option>
            <option value={AUDIENCES.WOMEN_ADULT}>Dewasa (Women)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="tpl-headers" className="text-xs font-medium text-[#475569]">
            Header Kolom (pisah koma)
          </label>
          <Input
            id="tpl-headers"
            value={headersText}
            onChange={(e) => setHeadersText(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="tpl-rows" className="text-xs font-medium text-[#475569]">
            Baris Data (1 baris per ukuran, pisah koma)
          </label>
          <textarea
            id="tpl-rows"
            rows={5}
            value={rowsText}
            onChange={(e) => setRowsText(e.target.value)}
            className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm tabular-nums text-[#0F172A] focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/40"
            required
          />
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
            <span>{editingId ? "Simpan Perubahan" : "Simpan Template"}</span>
          </Button>
          {editingId && (
            <Button type="button" variant="outline" onClick={resetForm}>
              Batal
            </Button>
          )}
        </div>
      </form>

      <div className="space-y-3 lg:col-span-7">
        {templates.length === 0 ? (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B]">
            Belum ada template Size Chart tersimpan.
          </div>
        ) : (
          templates.map((tpl) => (
            <div
              key={tpl.id}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-heading text-sm font-semibold text-[#0F172A]">
                    {tpl.name}
                  </h3>
                  <Badge variant="new" className="mt-1">
                    {tpl.audience === AUDIENCES.KIDS_GIRL ? "Anak" : "Dewasa"}
                  </Badge>
                </div>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => startEdit(tpl)}
                  >
                    <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Edit</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Hapus template ${tpl.name}`}
                    onClick={() => void handleDelete(tpl.id)}
                    className="text-[#B91C1C] hover:bg-[#FEE2E2]/70"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                  </Button>
                </div>
              </div>

              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E2E8F0] text-[#64748B]">
                    <tr>
                      {tpl.headers.map((h) => (
                        <th key={h} className="px-2 py-1.5 font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {tpl.rows.map((row, idx) => (
                      <tr key={idx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-2 py-1.5 tabular-nums text-[#0F172A]">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
