"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  Copy,
  Loader2,
  Package,
  PackageSearch,
  Search,
  Truck,
} from "lucide-react";
import { trackOrderAction } from "@/actions/order-actions";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/constants";
import { formatIDR } from "@/lib/format";
import type { TrackOrderResultDTO } from "@/lib/services/order-service";
import { useRecentOrdersStore } from "@/store/recent-orders-store";
import { RecentOrdersSection } from "@/components/storefront/RecentOrdersSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OrderStatusBadge } from "@/components/ui/order-status-badge";

export function TrackOrderClient() {
  const [orderNumber, setOrderNumber] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackOrderResultDTO | null>(null);
  const [copiedResi, setCopiedResi] = useState(false);
  const [mounted, setMounted] = useState(false);

  const recentOrders = useRecentOrdersStore((state) => state.orders);
  const addRecentOrder = useRecentOrdersStore((state) => state.addRecentOrder);
  const removeRecentOrder = useRecentOrdersStore(
    (state) => state.removeRecentOrder
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setOrder(null);
    setIsLoading(true);

    try {
      const result = await trackOrderAction({
        orderNumber,
        customerPhone,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setOrder(result.data);
      addRecentOrder({
        orderNumber: result.data.orderNumber,
        totalAmount: result.data.totalAmount,
        status: result.data.status,
        expiresAt: result.data.expiresAt,
        createdAt: result.data.createdAt,
      });
    } catch {
      setError("Terjadi kesalahan saat melacak pesanan. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCopyResi(resi: string) {
    try {
      await navigator.clipboard.writeText(resi);
      setCopiedResi(true);
      setTimeout(() => setCopiedResi(false), 2000);
    } catch {
      setCopiedResi(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7]">
            <PackageSearch className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold text-[#0F172A]">
              Lacak Pesanan
            </h1>
            <p className="text-sm text-[#64748B]">
              Masukkan nomor pesanan dan nomor WhatsApp yang digunakan saat checkout.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="track-order-number"
                className="block text-xs font-medium text-[#0F172A]"
              >
                Nomor Pesanan <span className="text-[#EF4444]">*</span>
              </label>
              <Input
                id="track-order-number"
                name="orderNumber"
                required
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="NS-20261230-001"
                className="uppercase tabular-nums"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="track-customer-phone"
                className="block text-xs font-medium text-[#0F172A]"
              >
                Nomor WhatsApp Pembeli <span className="text-[#EF4444]">*</span>
              </label>
              <Input
                id="track-customer-phone"
                name="customerPhone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="081234567890"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#FEE2E2] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#B91C1C]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isLoading}
            className="w-full sm:w-auto"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Mencari Pesanan...</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" strokeWidth={1.75} />
                <span>Cek Status Pesanan</span>
              </>
            )}
          </Button>
        </form>
      </div>

      {/* Track Order Result */}
      {order && (
        <section
          aria-label="Hasil pelacakan pesanan"
          className="mt-6 space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8"
        >
          <div className="flex flex-col gap-3 border-b border-[#E2E8F0] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-[#64748B]">
                Nomor Pesanan
              </p>
              <h2 className="mt-0.5 font-heading text-xl font-bold tabular-nums text-[#0F172A]">
                {order.orderNumber}
              </h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Penerima: {order.customerName} · {order.destinationLabel}
              </p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>

          {order.payment?.status === PAYMENT_STATUSES.REJECTED &&
            order.payment.rejectionReason && (
              <div
                role="alert"
                className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs leading-relaxed text-[#92400E]"
              >
                <p className="font-semibold">Catatan Verifikasi Pembayaran:</p>
                <p className="mt-1">{order.payment.rejectionReason}</p>
              </div>
            )}

          {order.trackingNumber && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <Truck className="h-5 w-5 text-[#0284C7]" strokeWidth={1.75} />
                <div>
                  <p className="text-xs text-[#0369A1]">
                    Nomor Resi ({order.courierCode.toUpperCase()} {order.courierService})
                  </p>
                  <p className="font-sans text-base font-bold tabular-nums text-[#0F172A]">
                    {order.trackingNumber}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outlineSky"
                size="sm"
                onClick={() => handleCopyResi(order.trackingNumber ?? "")}
              >
                {copiedResi ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#10B981]" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Salin Resi</span>
                  </>
                )}
              </Button>
            </div>
          )}

          <div>
            <h3 className="flex items-center gap-2 font-heading text-sm font-semibold text-[#0F172A]">
              <Package className="h-4 w-4 text-[#0284C7]" strokeWidth={1.75} />
              <span>Item Pesanan</span>
            </h3>
            <ul className="mt-3 divide-y divide-[#E2E8F0]">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-3 py-3 first:pt-0">
                  <div className="relative aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FBFF]">
                    <Image
                      src={item.imageUrlSnapshot}
                      alt={item.productNameSnapshot}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-heading text-sm font-semibold text-[#0F172A]">
                      {item.productNameSnapshot}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      {item.variantLabelSnapshot} × {item.quantity}
                    </p>
                    <p className="mt-1 font-sans text-sm font-semibold tabular-nums text-[#0F172A]">
                      {formatIDR(item.priceSnapshot * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-1.5 border-t border-[#E2E8F0] pt-4 text-sm">
            <div className="flex items-center justify-between text-[#64748B]">
              <span>Subtotal</span>
              <span className="tabular-nums text-[#0F172A]">
                {formatIDR(order.subtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#64748B]">
              <span>
                Ongkir ({order.courierCode.toUpperCase()} {order.courierService})
              </span>
              <span className="tabular-nums text-[#0F172A]">
                {formatIDR(order.shippingCost)}
              </span>
            </div>
            {order.uniqueCode > 0 && (
              <div className="flex items-center justify-between text-[#64748B]">
                <span>Kode Unik</span>
                <span className="tabular-nums text-[#0284C7]">
                  +{formatIDR(order.uniqueCode)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-3">
              <span className="font-heading font-bold text-[#0F172A]">
                Total Pembayaran
              </span>
              <span className="font-sans text-lg font-bold tabular-nums text-[#0284C7]">
                {formatIDR(order.totalAmount)}
              </span>
            </div>
          </div>

          {(order.status === ORDER_STATUSES.PENDING_PAYMENT ||
            order.status === ORDER_STATUSES.WAITING_VERIFICATION) && (
            <div className="pt-2">
              <Button asChild variant="primary" className="w-full sm:w-auto">
                <Link href={`/pesanan/${order.orderNumber}`}>
                  Lihat Instruksi Bayar &amp; Unggah Bukti
                </Link>
              </Button>
            </div>
          )}
        </section>
      )}

      {mounted && (
        <RecentOrdersSection
          orders={recentOrders}
          onRemove={removeRecentOrder}
        />
      )}
    </div>
  );
}
