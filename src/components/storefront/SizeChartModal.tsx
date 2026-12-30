"use client";

import { Ruler } from "lucide-react";
import type { SizeChartData } from "@/lib/domain/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export interface SizeChartModalProps {
  sizeChart: SizeChartData;
}

export function SizeChartModal({ sizeChart }: SizeChartModalProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-[#0284C7] transition-colors hover:bg-[#E0F2FE] cursor-pointer"
        >
          <Ruler className="h-4 w-4" strokeWidth={1.75} />
          <span>Lihat Size Chart</span>
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{sizeChart.title}</DialogTitle>
          <DialogDescription>{sizeChart.note}</DialogDescription>
        </DialogHeader>

        <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
          <table className="w-full min-w-[440px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FBFF]">
                {sizeChart.headers.map((header) => (
                  <th
                    key={header}
                    scope="col"
                    className="px-3.5 py-3 font-heading text-xs font-semibold text-[#0F172A]"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] bg-white">
              {sizeChart.rows.map((row, rowIndex) => (
                <tr key={row[0] ?? rowIndex} className="hover:bg-[#F8FBFF]/60">
                  {row.map((cell, colIndex) => (
                    <td
                      key={`${rowIndex}-${colIndex}`}
                      className={`px-3.5 py-3 tabular-nums ${
                        colIndex === 0
                          ? "font-heading font-semibold text-[#0284C7]"
                          : "text-[#0F172A]"
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 rounded-xl bg-[#F8FBFF] p-3 text-xs leading-relaxed text-[#64748B]">
          Tips: LD = Lingkar Dada, PB = Panjang Baju, LP = Lingkar Pinggang. Ukur baju anak yang
          paling nyaman dipakai di rumah untuk hasil ukuran paling akurat.
        </p>
      </DialogContent>
    </Dialog>
  );
}
