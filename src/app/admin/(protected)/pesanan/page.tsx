import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Package } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { formatIDR } from "@/lib/format";
import { adminOrderService } from "@/lib/services/admin-order-service";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/ui/order-status-badge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pesanan Admin",
  robots: { index: false, follow: false },
};

export default async function AdminOrdersPage() {
  await requireAdmin();
  const { orders, expiredCount } = await adminOrderService.listOrders();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0F172A]">
            Daftar Pesanan
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Status pesanan kadaluarsa diperiksa otomatis saat halaman dibuka.
            {expiredCount > 0
              ? ` ${expiredCount} pesanan kedaluwarsa baru saja dibersihkan dan stoknya dikembalikan.`
              : ""}
          </p>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href="/admin">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            <span>Kembali ke Ringkasan</span>
          </Link>
        </Button>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7]">
            <Package className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <h2 className="font-heading text-base font-semibold text-[#0F172A]">
            Belum Ada Pesanan Masuk
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Pesanan yang dibuat pelanggan melalui Checkout akan muncul secara otomatis di
            sini.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-[#F8FBFF] text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                <tr>
                  <th className="px-4 py-3.5">No. Pesanan</th>
                  <th className="px-4 py-3.5">Pelanggan</th>
                  <th className="px-4 py-3.5">Pengiriman</th>
                  <th className="px-4 py-3.5 text-right">Total</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#F8FBFF]/60">
                    <td className="px-4 py-3.5 font-heading font-semibold tabular-nums text-[#0F172A]">
                      {order.orderNumber}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#0F172A]">{order.customerName}</p>
                      <p className="text-xs tabular-nums text-[#64748B]">
                        {order.customerPhone}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#64748B]">
                      <p className="font-medium text-[#0F172A]">
                        {order.courierCode.toUpperCase()} {order.courierService}
                      </p>
                      <p className="max-w-[220px] truncate">{order.destinationLabel}</p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-sans font-semibold tabular-nums text-[#0F172A]">
                      {formatIDR(order.totalAmount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/pesanan/${order.orderNumber}`}>
                          <span>Lihat</span>
                          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
