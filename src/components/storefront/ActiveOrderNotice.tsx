import Link from "next/link";
import { ArrowRight, Clock, FileCheck2 } from "lucide-react";
import { ORDER_STATUSES } from "@/lib/constants";
import { formatIDR, formatShortDateTimeID } from "@/lib/format";
import type { RecentOrderEntry } from "@/store/recent-orders-store";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/ui/order-status-badge";

export interface ActiveOrderNoticeProps {
  order: RecentOrderEntry;
  variant: "card" | "compact";
  onNavigate?: () => void;
}

export function ActiveOrderNotice({
  order,
  variant,
  onNavigate,
}: ActiveOrderNoticeProps) {
  const isWaitingVerification =
    order.status === ORDER_STATUSES.WAITING_VERIFICATION;
  const formattedDeadline = isWaitingVerification
    ? ""
    : formatShortDateTimeID(order.expiresAt);

  const Icon = isWaitingVerification ? FileCheck2 : Clock;
  const cardTitle = isWaitingVerification
    ? `Pesanan Menunggu Verifikasi (${order.orderNumber})`
    : `Pesanan Menunggu Pembayaran (${order.orderNumber})`;
  const compactLabel = isWaitingVerification
    ? "Menunggu Verifikasi"
    : "Menunggu Pembayaran";
  const ctaLabel = isWaitingVerification
    ? "Lihat Status Pembayaran"
    : "Kembali ke Halaman Pembayaran";
  const compactCtaLabel = isWaitingVerification
    ? "Lihat Status"
    : "Buka Pembayaran";
  const href = `/pesanan/${order.orderNumber}`;

  if (variant === "compact") {
    return (
      <div
        data-testid="active-order-banner"
        className="mx-5 mt-3 shrink-0 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] p-3"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-start gap-2">
            <Icon
              className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]"
              strokeWidth={1.75}
            />
            <div className="min-w-0">
              <p className="font-heading text-xs font-semibold text-[#0F172A]">
                {compactLabel}
              </p>
              <p className="mt-0.5 truncate font-sans text-xs tabular-nums text-[#475569]">
                {order.orderNumber} · {formatIDR(order.totalAmount)}
              </p>
            </div>
          </div>
          <OrderStatusBadge status={order.status} className="shrink-0" />
        </div>

        <Button
          asChild
          variant="outlineSky"
          size="default"
          className="mt-2.5 w-full bg-white text-xs font-semibold"
        >
          <Link href={href} onClick={onNavigate}>
            <span>{compactCtaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <section
      aria-label="Pesanan aktif di perangkat ini"
      data-testid="active-order-card"
      className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-5 text-left sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#0284C7] border border-[#BAE6FD]">
            <Icon className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <h2 className="break-words font-heading text-base font-bold text-[#0F172A] sm:text-lg tabular-nums">
              {cardTitle}
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Total transfer{" "}
              <span className="font-semibold tabular-nums text-[#0F172A]">
                {formatIDR(order.totalAmount)}
              </span>
              {formattedDeadline ? (
                <>
                  {" "}
                  · Batas bayar{" "}
                  <span className="font-medium tabular-nums text-[#0F172A]">
                    {formattedDeadline}
                  </span>
                </>
              ) : null}
            </p>
          </div>
        </div>
        <OrderStatusBadge status={order.status} className="w-fit shrink-0" />
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[#475569]">
        {isWaitingVerification
          ? "Bukti pembayaran Anda sedang dicek oleh admin. Anda dapat kembali memantau status pesanan ini kapan saja."
          : "Pesanan terakhir Anda di perangkat ini masih menunggu pembayaran. Lanjutkan sebelum batas waktu berakhir agar stok tetap aman."}
      </p>

      <div className="mt-4">
        <Button asChild variant="primary" size="lg" className="w-full sm:w-auto">
          <Link href={href} onClick={onNavigate}>
            <span>{ctaLabel}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </Link>
        </Button>
      </div>
    </section>
  );
}
