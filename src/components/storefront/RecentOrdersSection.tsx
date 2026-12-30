import Link from "next/link";
import { ArrowRight, History, Trash2 } from "lucide-react";
import { ORDER_STATUSES } from "@/lib/constants";
import { formatIDR, formatShortDateTimeID } from "@/lib/format";
import {
  getEffectiveRecentOrderStatus,
  type RecentOrderEntry,
} from "@/store/recent-orders-store";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/ui/order-status-badge";

export interface RecentOrdersSectionProps {
  orders: ReadonlyArray<RecentOrderEntry>;
  onRemove: (orderNumber: string) => void;
}

export function RecentOrdersSection({
  orders,
  onRemove,
}: RecentOrdersSectionProps) {
  if (orders.length === 0) {
    return null;
  }

  const nowMs = Date.now();

  return (
    <section
      aria-label="Pesanan terakhir di perangkat ini"
      className="mt-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]">
          <History className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <div className="min-w-0">
          <h2 className="font-heading text-lg font-bold text-[#0F172A]">
            Pesanan Terakhir di Perangkat Ini
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-[#64748B]">
            Hanya nomor pesanan, total, dan status yang disimpan di browser ini —
            tanpa alamat atau nomor telepon.
          </p>
        </div>
      </div>

      <ul className="mt-5 divide-y divide-[#E2E8F0]">
        {orders.map((order) => {
          const effectiveStatus = getEffectiveRecentOrderStatus(order, nowMs);
          const createdLabel = formatShortDateTimeID(order.createdAt);
          const isPending = effectiveStatus === ORDER_STATUSES.PENDING_PAYMENT;
          const actionLabel = isPending ? "Lanjut Bayar" : "Lihat Pesanan";

          return (
            <li
              key={order.orderNumber}
              className="flex flex-col gap-3 py-4 first:pt-1 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/pesanan/${order.orderNumber}`}
                    className="font-heading text-sm font-bold tabular-nums text-[#0F172A] transition-colors hover:text-[#0284C7]"
                  >
                    {order.orderNumber}
                  </Link>
                  <OrderStatusBadge status={effectiveStatus} />
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
                  <span className="font-semibold tabular-nums text-[#0F172A]">
                    {formatIDR(order.totalAmount)}
                  </span>
                  {createdLabel ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{createdLabel}</span>
                    </>
                  ) : null}
                </div>
              </div>

              <div className="flex items-center gap-2 sm:shrink-0">
                <Button
                  asChild
                  variant={isPending ? "primary" : "outlineSky"}
                  size="default"
                  className="flex-1 text-xs font-semibold sm:flex-none"
                >
                  <Link href={`/pesanan/${order.orderNumber}`}>
                    <span>{actionLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </Link>
                </Button>

                <button
                  type="button"
                  onClick={() => onRemove(order.orderNumber)}
                  aria-label={`Hapus ${order.orderNumber} dari daftar perangkat`}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#64748B] transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#EF4444] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
