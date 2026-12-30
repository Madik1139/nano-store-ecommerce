import Link from "next/link";
import { ArrowRight, Package, ShoppingBag, Truck } from "lucide-react";
import { formatIDR } from "@/lib/format";
import type { OrderSummaryRecord } from "@/lib/repositories/order-repository";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/ui/order-status-badge";

export interface CustomerOrderHistoryProps {
  orders: OrderSummaryRecord[];
  linkedGuestOrderCount?: number;
}

export function CustomerOrderHistory({
  orders,
  linkedGuestOrderCount = 0,
}: CustomerOrderHistoryProps) {
  return (
    <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-[#0F172A]">
            <Package className="h-4 w-4 text-[#0284C7]" strokeWidth={1.75} />
            <span>Riwayat Pesanan</span>
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Pesanan tamu dengan email yang sama otomatis terhubung ke akun Anda.
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/lacak">Lacak Pesanan Lain</Link>
        </Button>
      </div>

      {linkedGuestOrderCount > 0 && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-4 py-3 text-xs font-medium text-[#0369A1]"
        >
          {linkedGuestOrderCount} pesanan tamu sebelumnya dengan email akun ini
          berhasil dihubungkan otomatis ke riwayat Anda.
        </div>
      )}

      {orders.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FBFF] px-4 py-8 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7]">
            <ShoppingBag className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <p className="font-heading text-sm font-semibold text-[#0F172A]">
            Belum Ada Riwayat Pesanan
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Pesanan yang Anda buat saat masuk atau dengan email yang sama akan
            muncul di sini.
          </p>
          <div className="mt-4">
            <Button asChild variant="primary" size="sm">
              <Link href="/katalog">Mulai Belanja</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 divide-y divide-[#E2E8F0]">
          {orders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col justify-between gap-3 py-4 first:pt-2 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/pesanan/${order.orderNumber}`}
                    className="font-heading text-sm font-bold tabular-nums text-[#0F172A] hover:text-[#0284C7]"
                  >
                    {order.orderNumber}
                  </Link>
                  <OrderStatusBadge status={order.status} />
                </div>
                <p className="text-xs text-[#64748B]">
                  {order.itemCount} item · {order.courierCode.toUpperCase()}{" "}
                  {order.courierService} · {order.destinationLabel}
                </p>
                {order.trackingNumber && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-[#0284C7]">
                    <Truck className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span className="tabular-nums">Resi: {order.trackingNumber}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
                <span className="font-sans text-base font-bold tabular-nums text-[#0F172A]">
                  {formatIDR(order.totalAmount)}
                </span>
                <Button asChild variant="outlineSky" size="sm">
                  <Link href={`/pesanan/${order.orderNumber}`}>
                    <span>Detail</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
