"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer } from "lucide-react";
import { formatIDR, formatShortDateTimeID, formatWeight } from "@/lib/format";
import type { AdminOrderDetailDTO } from "@/lib/repositories/admin-order-repository";
import { Button } from "@/components/ui/button";

export interface PrintLabelProps {
  order: AdminOrderDetailDTO;
  storeName: string;
  originLabel: string;
  whatsappNumber: string;
  showControls?: boolean;
}

export function PrintLabel({
  order,
  storeName,
  originLabel,
  whatsappNumber,
  showControls = true,
}: PrintLabelProps) {
  const [mode, setMode] = useState<"label" | "invoice">("label");

  const totalWeight = order.items.reduce(
    (sum, item) => sum + item.weightGramSnapshot * item.quantity,
    0
  );
  const totalQty = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="space-y-4">
      {showControls && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/pesanan">
                <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                <span>Kembali</span>
              </Link>
            </Button>
            <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] p-1">
              <button
                type="button"
                onClick={() => setMode("label")}
                className={`min-h-[44px] sm:min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === "label"
                    ? "bg-[#0284C7] text-white"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                Label Pengiriman A6
              </button>
              <button
                type="button"
                onClick={() => setMode("invoice")}
                className={`min-h-[44px] sm:min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === "invoice"
                    ? "bg-[#0284C7] text-white"
                    : "text-[#475569] hover:text-[#0F172A]"
                }`}
              >
                Invoice Ringkas
              </button>
            </div>
          </div>

          <Button type="button" variant="primary" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" strokeWidth={1.75} />
            <span>Cetak (105mm × 148mm)</span>
          </Button>
        </div>
      )}

      {/* A6 Print Canvas (105mm x 148mm) */}
      <article
        aria-label={mode === "label" ? "Label Pengiriman A6" : "Invoice Pesanan A6"}
        className="print-label-a6 mx-auto w-full max-w-[105mm] min-h-[148mm] rounded-2xl border border-[#0F172A] bg-white p-4 text-[#0F172A] print:max-w-none print:rounded-none print:border print:border-[#0F172A]"
      >
        <div className="flex items-start justify-between gap-2 border-b-2 border-[#0F172A] pb-2.5">
          <div>
            <p className="font-heading text-base font-bold leading-tight">{storeName}</p>
            <p className="text-[10px] text-[#475569]">WA: {whatsappNumber}</p>
            <p className="text-[10px] text-[#475569]">Asal: {originLabel}</p>
          </div>
          <div className="text-right">
            <p className="rounded bg-[#0F172A] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              {order.courierCode.toUpperCase()} {order.courierService}
            </p>
            <p className="mt-1 text-[10px] font-semibold tabular-nums">
              {order.orderNumber}
            </p>
            <p className="text-[9px] text-[#475569]">{formatWeight(totalWeight)}</p>
          </div>
        </div>

        {order.trackingNumber && (
          <div className="mt-2.5 rounded-lg border border-dashed border-[#0F172A] px-2.5 py-1.5 text-center">
            <p className="text-[9px] uppercase tracking-wider text-[#475569]">Nomor Resi</p>
            <p className="font-heading text-sm font-bold tracking-wider tabular-nums">
              {order.trackingNumber}
            </p>
          </div>
        )}

        <div className="mt-3 border-b border-[#CBD5E1] pb-2.5">
          <p className="text-[9px] font-bold uppercase tracking-wider text-[#475569]">
            Penerima
          </p>
          <p className="mt-0.5 font-heading text-sm font-bold leading-snug">
            {order.customerName}
          </p>
          <p className="text-xs font-semibold tabular-nums">{order.customerPhone}</p>
          <p className="mt-1 text-[11px] leading-snug">{order.shippingAddress}</p>
          <p className="mt-0.5 text-[10px] font-medium text-[#334155]">
            {order.destinationLabel}
          </p>
        </div>

        <div className="mt-2.5">
          <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-[#475569]">
            <span>Isi Paket ({totalQty} pcs)</span>
            <span>{mode === "invoice" ? "Subtotal" : "Qty"}</span>
          </div>
          <ul className="mt-1.5 divide-y divide-[#E2E8F0] text-[10px]">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-2 py-1">
                <div className="min-w-0">
                  <p className="font-semibold leading-tight">{item.productNameSnapshot}</p>
                  <p className="text-[9px] text-[#475569]">{item.variantLabelSnapshot}</p>
                </div>
                {mode === "invoice" ? (
                  <span className="shrink-0 text-right tabular-nums">
                    {item.quantity}× {formatIDR(item.priceSnapshot)}
                  </span>
                ) : (
                  <span className="shrink-0 font-bold tabular-nums">×{item.quantity}</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {mode === "invoice" && (
          <div className="mt-3 space-y-1 border-t border-[#0F172A] pt-2 text-[10px]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatIDR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Ongkos Kirim</span>
              <span className="tabular-nums">{formatIDR(order.shippingCost)}</span>
            </div>
            {order.uniqueCode > 0 && (
              <div className="flex justify-between">
                <span>Kode Unik</span>
                <span className="tabular-nums">{formatIDR(order.uniqueCode)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-[#CBD5E1] pt-1 text-xs font-bold">
              <span>Total</span>
              <span className="tabular-nums">{formatIDR(order.totalAmount)}</span>
            </div>
          </div>
        )}

        {order.notes && (
          <div className="mt-2.5 rounded border border-[#CBD5E1] bg-[#F8FAFC] p-2 text-[9px]">
            <span className="font-bold">Catatan:</span> {order.notes}
          </div>
        )}

        <div className="mt-3 border-t border-dashed border-[#CBD5E1] pt-2 text-center text-[9px] text-[#475569]">
          <p>Tanggal order: {formatShortDateTimeID(order.createdAt)}</p>
          <p className="mt-0.5 font-medium">
            Mohon rekam video unboxing saat membuka paket. Terima kasih!
          </p>
        </div>
      </article>
    </div>
  );
}
