"use client";

import { Plus, Trash2 } from "lucide-react";
import type { SizeChartData } from "@/lib/domain/types";
import type { SizeChartTemplateDTO } from "@/lib/repositories/admin-catalog-repository";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface SizeChartEditorProps {
  sizeChart: SizeChartData;
  onChange: (next: SizeChartData) => void;
  templates: SizeChartTemplateDTO[];
}

export function SizeChartEditor({
  sizeChart,
  onChange,
  templates,
}: SizeChartEditorProps) {
  function applyTemplate(templateId: string) {
    const selected = templates.find((tpl) => tpl.id === templateId);
    if (!selected) return;
    onChange({
      ...sizeChart,
      title: selected.name,
      headers: [...selected.headers],
      rows: selected.rows.map((row) => [...row]),
    });
  }

  function addRow() {
    onChange({
      ...sizeChart,
      rows: [...sizeChart.rows, sizeChart.headers.map(() => "")],
    });
  }

  function removeRow(rowIndex: number) {
    onChange({
      ...sizeChart,
      rows: sizeChart.rows.filter((_, idx) => idx !== rowIndex),
    });
  }

  return (
    <section className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-heading text-base font-semibold text-[#0F172A]">
            Panduan Ukuran (Size Chart)
          </h2>
          <p className="text-xs text-[#64748B]">
            Terapkan template tersimpan agar pengisian puluhan SKU lebih cepat.
          </p>
        </div>

        {templates.length > 0 && (
          <div className="flex items-center gap-2">
            <select
              defaultValue=""
              aria-label="Pilih template Size Chart"
              onChange={(event) => {
                if (event.target.value) applyTemplate(event.target.value);
              }}
              className="min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-3 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/40"
            >
              <option value="">Terapkan Template...</option>
              {templates.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="text-xs font-medium text-[#475569]">Judul Size Chart</label>
          <Input
            value={sizeChart.title}
            onChange={(event) => onChange({ ...sizeChart, title: event.target.value })}
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-[#475569]">Catatan Tambahan</label>
          <Input
            value={sizeChart.note}
            onChange={(event) => onChange({ ...sizeChart, note: event.target.value })}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] text-left text-xs">
          <thead>
            <tr>
              {sizeChart.headers.map((header, colIdx) => (
                <th key={`h-${colIdx}`} className="pb-2 pr-2">
                  <Input
                    value={header}
                    onChange={(event) => {
                      const nextHeaders = [...sizeChart.headers];
                      nextHeaders[colIdx] = event.target.value;
                      onChange({ ...sizeChart, headers: nextHeaders });
                    }}
                    aria-label={`Header kolom ${colIdx + 1}`}
                    className="font-semibold"
                  />
                </th>
              ))}
              <th className="pb-2 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {sizeChart.rows.map((row, rowIdx) => (
              <tr key={`r-${rowIdx}`}>
                {sizeChart.headers.map((_, colIdx) => (
                  <td key={`c-${rowIdx}-${colIdx}`} className="py-1.5 pr-2">
                    <Input
                      value={row[colIdx] ?? ""}
                      onChange={(event) => {
                        const nextRows = sizeChart.rows.map((r, rI) =>
                          rI === rowIdx
                            ? r.map((cell, cI) =>
                                cI === colIdx ? event.target.value : cell
                              )
                            : r
                        );
                        onChange({ ...sizeChart, rows: nextRows });
                      }}
                      aria-label={`Baris ${rowIdx + 1} kolom ${colIdx + 1}`}
                      className="tabular-nums"
                    />
                  </td>
                ))}
                <td className="py-1.5 text-right">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Hapus baris ukuran ${rowIdx + 1}`}
                    onClick={() => removeRow(rowIdx)}
                    className="text-[#B91C1C] hover:bg-[#FEE2E2]/70"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Button type="button" variant="outline" size="sm" onClick={addRow}>
        <Plus className="h-4 w-4" strokeWidth={1.75} />
        <span>Tambah Baris Ukuran</span>
      </Button>
    </section>
  );
}
