"use client";

import { useState } from "react";
import { Check, Loader2, Minus, Plus } from "lucide-react";
import { updateVariantStockAction } from "@/actions/admin-inventory-actions";
import { STORE_DEFAULTS } from "@/lib/constants";
import { isLowStock } from "@/lib/domain/admin";
import { Badge } from "@/components/ui/badge";

export interface StockQuickEditProps {
  variantId: string;
  initialStock: number;
  variantLabel: string;
  onUpdated?: (variantId: string, newStock: number) => void;
}

export function StockQuickEdit({
  variantId,
  initialStock,
  variantLabel,
  onUpdated,
}: StockQuickEditProps) {
  const [stock, setStock] = useState<number>(Math.max(0, initialStock));
  const [draft, setDraft] = useState<string>(String(Math.max(0, initialStock)));
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function persistStock(nextValue: number) {
    const clamped = Math.max(0, Math.min(99999, Math.floor(nextValue)));
    const previous = stock;

    setStock(clamped);
    setDraft(String(clamped));
    setStatus("saving");
    setErrorMsg(null);

    const result = await updateVariantStockAction({
      variantId,
      stock: clamped,
    });

    if (!result.ok) {
      setStock(previous);
      setDraft(String(previous));
      setStatus("error");
      setErrorMsg(result.error);
      return;
    }

    setStock(result.data.stock);
    setDraft(String(result.data.stock));
    setStatus("saved");
    onUpdated?.(variantId, result.data.stock);
  }

  function handleCommitDraft() {
    const parsed = Number.parseInt(draft, 10);
    if (Number.isNaN(parsed) || parsed < 0) {
      setDraft(String(stock));
      return;
    }
    if (parsed === stock) {
      return;
    }
    void persistStock(parsed);
  }

  const lowStock = isLowStock(stock, STORE_DEFAULTS.LOW_STOCK_THRESHOLD);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex items-center overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <button
          type="button"
          aria-label={`Kurangi stok ${variantLabel}`}
          disabled={status === "saving" || stock <= 0}
          onClick={() => void persistStock(stock - 1)}
          className="inline-flex h-11 w-11 items-center justify-center text-[#0F172A] transition-colors hover:bg-[#E0F2FE] hover:text-[#0284C7] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <Minus className="h-4 w-4" strokeWidth={2} />
        </button>

        <input
          type="number"
          min={0}
          max={99999}
          inputMode="numeric"
          aria-label={`Jumlah stok ${variantLabel}`}
          value={draft}
          disabled={status === "saving"}
          onChange={(event) => {
            setDraft(event.target.value);
            if (status === "saved" || status === "error") {
              setStatus("idle");
            }
          }}
          onBlur={handleCommitDraft}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              handleCommitDraft();
            }
          }}
          className="h-11 w-16 border-x border-[#E2E8F0] bg-white text-center font-sans text-sm font-semibold tabular-nums text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#38BDF8]"
        />

        <button
          type="button"
          aria-label={`Tambah stok ${variantLabel}`}
          disabled={status === "saving"}
          onClick={() => void persistStock(stock + 1)}
          className="inline-flex h-11 w-11 items-center justify-center text-[#0F172A] transition-colors hover:bg-[#E0F2FE] hover:text-[#0284C7] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>

      {stock === 0 ? (
        <Badge variant="danger">Habis</Badge>
      ) : lowStock ? (
        <Badge variant="warning">Menipis</Badge>
      ) : null}

      {status === "saving" && (
        <Loader2
          className="h-4 w-4 animate-spin text-[#0284C7]"
          aria-label="Menyimpan stok"
        />
      )}
      {status === "saved" && (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#047857]">
          <Check className="h-3.5 w-3.5" strokeWidth={2} />
          Tersimpan
        </span>
      )}
      {status === "error" && errorMsg && (
        <span role="alert" className="text-xs font-medium text-[#B91C1C]">
          {errorMsg}
        </span>
      )}
    </div>
  );
}
