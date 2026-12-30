import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Package,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { ORDER_STATUS_LABELS, ORDER_STATUSES, type OrderStatus } from "@/lib/constants";
import { formatIDR } from "@/lib/format";
import { adminDashboardService } from "@/lib/services/admin-dashboard-service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ringkasan Admin",
  robots: { index: false, follow: false },
};

const DASHBOARD_STATUS_ORDER: readonly OrderStatus[] = [
  ORDER_STATUSES.WAITING_VERIFICATION,
  ORDER_STATUSES.PROCESSING,
  ORDER_STATUSES.PENDING_PAYMENT,
  ORDER_STATUSES.SHIPPED,
  ORDER_STATUSES.COMPLETED,
  ORDER_STATUSES.CANCELLED,
  ORDER_STATUSES.EXPIRED,
];

export default async function AdminHomePage() {
  const admin = await requireAdmin();
  const overview = await adminDashboardService.getOverview();
  const { metrics, lowStockVariants, activeProductCount, expiredCount } = overview;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#0284C7]">
            Ringkasan Operasional
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-[#0F172A]">
            Halo, {admin.name}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Pantau omzet, verifikasi pembayaran, dan varian dengan stok menipis hari ini.
            {expiredCount > 0
              ? ` ${expiredCount} pesanan kedaluwarsa baru dibersihkan dan stoknya dikembalikan.`
              : ""}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button asChild variant="primary" size="sm">
            <Link href="/admin/pesanan?status=WAITING_VERIFICATION">
              <span>Cek Bukti Bayar</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </Button>
          <Button asChild variant="outlineSky" size="sm">
            <Link href="/admin/produk/baru">Tambah Produk</Link>
          </Button>
        </div>
      </div>

      {/* Revenue & Primary KPIs */}
      <section aria-label="Ringkasan Omzet" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-xs font-medium">Omzet Hari Ini</span>
            <TrendingUp className="h-4 w-4 text-[#0284C7]" strokeWidth={1.75} />
          </div>
          <p className="mt-2 font-sans text-2xl font-bold tabular-nums text-[#0F172A]">
            {formatIDR(metrics.todayRevenue)}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Pesanan terbayar (WIB)</p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-xs font-medium">Omzet Bulan Ini</span>
            <CheckCircle2 className="h-4 w-4 text-[#10B981]" strokeWidth={1.75} />
          </div>
          <p className="mt-2 font-sans text-2xl font-bold tabular-nums text-[#0F172A]">
            {formatIDR(metrics.monthRevenue)}
          </p>
          <p className="mt-1 text-xs tabular-nums text-[#64748B]">
            Total terbayar: {metrics.paidOrderCount} order
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-xs font-medium">Perlu Cek Bukti</span>
            <Clock className="h-4 w-4 text-[#EC4899]" strokeWidth={1.75} />
          </div>
          <p className="mt-2 font-sans text-2xl font-bold tabular-nums text-[#0F172A]">
            {metrics.statusCounts.WAITING_VERIFICATION}
          </p>
          <Link
            href="/admin/pesanan?status=WAITING_VERIFICATION"
            className="mt-1 inline-flex text-xs font-semibold text-[#0284C7] hover:underline"
          >
            Buka antrean verifikasi →
          </Link>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-xs font-medium">Siap Packing</span>
            <ShoppingBag className="h-4 w-4 text-[#0284C7]" strokeWidth={1.75} />
          </div>
          <p className="mt-2 font-sans text-2xl font-bold tabular-nums text-[#0F172A]">
            {metrics.statusCounts.PROCESSING}
          </p>
          <p className="mt-1 text-xs tabular-nums text-[#64748B]">
            {activeProductCount} produk aktif di katalog
          </p>
        </div>
      </section>

      {/* Order Counts Per Status */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-base font-semibold text-[#0F172A]">
            Pesanan per Status
          </h2>
          <Link
            href="/admin/pesanan"
            className="text-xs font-semibold text-[#0284C7] hover:underline"
          >
            Lihat semua ({metrics.totalOrderCount})
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {DASHBOARD_STATUS_ORDER.map((status) => (
            <Link
              key={status}
              href={`/admin/pesanan?status=${status}`}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] p-3.5 transition-colors hover:border-[#0284C7] hover:bg-[#E0F2FE]/40"
            >
              <p className="font-sans text-xl font-bold tabular-nums text-[#0F172A]">
                {metrics.statusCounts[status]}
              </p>
              <p className="mt-1 text-[11px] font-medium leading-tight text-[#64748B]">
                {ORDER_STATUS_LABELS[status]}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Low Stock Alert */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-[#F59E0B]" strokeWidth={1.75} />
            <h2 className="font-heading text-base font-semibold text-[#0F172A]">
              Peringatan Stok Menipis (stok ≤ 3)
            </h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/produk">
              <Package className="h-4 w-4" strokeWidth={1.75} />
              <span>Kelola Stok Produk</span>
            </Link>
          </Button>
        </div>

        {lowStockVariants.length === 0 ? (
          <p className="mt-4 rounded-xl bg-[#F8FBFF] p-4 text-sm text-[#64748B]">
            Semua varian aktif memiliki stok di atas 3 pcs.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#E2E8F0] overflow-hidden rounded-xl border border-[#E2E8F0]">
            {lowStockVariants.map((variant) => (
              <div
                key={variant.id}
                className="flex flex-col gap-2 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={variant.imageUrl}
                    alt={variant.productName}
                    className="h-12 w-9 shrink-0 rounded-lg border border-[#E2E8F0] object-cover"
                  />
                  <div className="min-w-0">
                    <Link
                      href={`/admin/produk/${variant.productId}`}
                      className="truncate font-heading text-sm font-semibold text-[#0F172A] hover:text-[#0284C7]"
                    >
                      {variant.productName}
                    </Link>
                    <p className="text-xs text-[#64748B]">
                      {variant.colorName} · {variant.sizeLabel}
                      {variant.ageLabel ? ` (${variant.ageLabel})` : ""} · SKU{" "}
                      <span className="tabular-nums">{variant.sku}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:shrink-0">
                  <Badge variant={variant.stock === 0 ? "danger" : "warning"} className="tabular-nums">
                    {variant.stock === 0 ? "Habis (0 pcs)" : `Sisa ${variant.stock} pcs`}
                  </Badge>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/produk/${variant.productId}`}>Ubah Stok</Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
