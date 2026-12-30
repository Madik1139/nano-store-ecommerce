"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Package,
  Printer,
  Search,
  Truck,
  XCircle,
} from "lucide-react";
import {
  cancelOrderAction,
  completeOrderAction,
  shipOrderAction,
} from "@/actions/admin-order-actions";
import { ORDER_STATUS_LABELS, ORDER_STATUSES, type OrderStatus } from "@/lib/constants";
import { formatIDR, formatShortDateTimeID } from "@/lib/format";
import type { AdminOrderDetailDTO } from "@/lib/repositories/admin-order-repository";
import { cn } from "@/lib/utils";
import { VerifyPaymentModal } from "@/components/admin/VerifyPaymentModal";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { OrderStatusBadge } from "@/components/ui/order-status-badge";

export interface AdminOrdersClientProps {
  initialOrders: AdminOrderDetailDTO[];
  initialStatusCounts: Record<OrderStatus, number>;
  activeFilter?: OrderStatus;
  searchQuery?: string;
  currentPage?: number;
  totalPages?: number;
  totalFilteredCount?: number;
  expiredCount: number;
}

const STATUS_TABS: ReadonlyArray<{ value: OrderStatus | "ALL"; label: string }> = [
  { value: "ALL", label: "Semua" },
  {
    value: ORDER_STATUSES.WAITING_VERIFICATION,
    label: ORDER_STATUS_LABELS.WAITING_VERIFICATION,
  },
  { value: ORDER_STATUSES.PENDING_PAYMENT, label: ORDER_STATUS_LABELS.PENDING_PAYMENT },
  { value: ORDER_STATUSES.PROCESSING, label: ORDER_STATUS_LABELS.PROCESSING },
  { value: ORDER_STATUSES.SHIPPED, label: ORDER_STATUS_LABELS.SHIPPED },
  { value: ORDER_STATUSES.COMPLETED, label: ORDER_STATUS_LABELS.COMPLETED },
  { value: ORDER_STATUSES.CANCELLED, label: ORDER_STATUS_LABELS.CANCELLED },
  { value: ORDER_STATUSES.EXPIRED, label: ORDER_STATUS_LABELS.EXPIRED },
];

function buildOrdersHref(params: {
  status?: OrderStatus | "ALL";
  q?: string;
  page?: number;
}): string {
  const sp = new URLSearchParams();
  if (params.status && params.status !== "ALL") {
    sp.set("status", params.status);
  }
  if (params.q && params.q.trim()) {
    sp.set("q", params.q.trim());
  }
  if (params.page && params.page > 1) {
    sp.set("page", String(params.page));
  }
  const qs = sp.toString();
  return qs ? `/admin/pesanan?${qs}` : "/admin/pesanan";
}

export function AdminOrdersClient({
  initialOrders,
  initialStatusCounts,
  activeFilter,
  searchQuery = "",
  currentPage = 1,
  totalPages = 1,
  totalFilteredCount,
  expiredCount,
}: AdminOrdersClientProps) {
  const router = useRouter();
  const [orders, setOrders] = useState<AdminOrderDetailDTO[]>(initialOrders);
  const [counts, setCounts] = useState<Record<OrderStatus, number>>(initialStatusCounts);
  const [queryInput, setQueryInput] = useState(searchQuery);

  const [verifyOrder, setVerifyOrder] = useState<AdminOrderDetailDTO | null>(null);
  const [shipOrder, setShipOrder] = useState<AdminOrderDetailDTO | null>(null);
  const [trackingInput, setTrackingInput] = useState("");
  const [cancelTarget, setCancelTarget] = useState<AdminOrderDetailDTO | null>(null);

  const [pendingId, setPendingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );

  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  useEffect(() => {
    setCounts(initialStatusCounts);
  }, [initialStatusCounts]);

  useEffect(() => {
    setQueryInput(searchQuery);
  }, [searchQuery]);

  const activeTab: OrderStatus | "ALL" = activeFilter ?? "ALL";
  const totalCount = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const filteredTotal = totalFilteredCount ?? orders.length;

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault();
    router.push(
      buildOrdersHref({
        status: activeTab,
        q: queryInput,
        page: 1,
      })
    );
  }

  function applyOrderUpdate(updated: AdminOrderDetailDTO, successMessage: string) {
    setOrders((prev) => {
      const existing = prev.find((item) => item.id === updated.id);
      if (existing && existing.status !== updated.status) {
        setCounts((prevCounts) => ({
          ...prevCounts,
          [existing.status]: Math.max(0, (prevCounts[existing.status] ?? 0) - 1),
          [updated.status]: (prevCounts[updated.status] ?? 0) + 1,
        }));
      }
      if (activeFilter && updated.status !== activeFilter) {
        return prev.filter((item) => item.id !== updated.id);
      }
      return prev.map((item) => (item.id === updated.id ? updated : item));
    });
    setFeedback({ type: "ok", text: successMessage });
  }

  async function handleShipSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!shipOrder) return;
    if (trackingInput.trim().length < 3) {
      setFeedback({ type: "error", text: "Nomor resi minimal 3 karakter." });
      return;
    }

    setPendingId(shipOrder.id);
    setFeedback(null);
    const result = await shipOrderAction({
      orderId: shipOrder.id,
      trackingNumber: trackingInput.trim(),
    });
    setPendingId(null);

    if (!result.ok) {
      setFeedback({ type: "error", text: result.error });
      return;
    }

    applyOrderUpdate(
      result.data,
      `Resi ${result.data.trackingNumber} tersimpan. Pesanan ${result.data.orderNumber} ditandai Dikirim.`
    );
    setShipOrder(null);
    setTrackingInput("");
  }

  async function handleComplete(order: AdminOrderDetailDTO) {
    setPendingId(order.id);
    setFeedback(null);
    const result = await completeOrderAction({ orderId: order.id });
    setPendingId(null);

    if (!result.ok) {
      setFeedback({ type: "error", text: result.error });
      return;
    }

    applyOrderUpdate(result.data, `Pesanan ${result.data.orderNumber} selesai.`);
  }

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    setPendingId(cancelTarget.id);
    setFeedback(null);
    const result = await cancelOrderAction({ orderId: cancelTarget.id });
    setPendingId(null);

    if (!result.ok) {
      setFeedback({ type: "error", text: result.error });
      setCancelTarget(null);
      return;
    }

    applyOrderUpdate(
      result.data,
      `Pesanan ${result.data.orderNumber} dibatalkan dan stok dikembalikan secara atomik.`
    );
    setCancelTarget(null);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0F172A]">
            Manajemen Pesanan
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Verifikasi bukti transfer, input nomor resi, cetak label A6, atau batalkan pesanan.
            {expiredCount > 0
              ? ` ${expiredCount} pesanan kedaluwarsa baru saja dibersihkan dan stoknya dikembalikan.`
              : ""}
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex w-full gap-2 sm:w-80">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              strokeWidth={1.75}
            />
            <Input
              value={queryInput}
              onChange={(event) => setQueryInput(event.target.value)}
              placeholder="Cari no. order, nama, WA..."
              aria-label="Cari pesanan admin"
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="secondary" className="shrink-0">
            Cari
          </Button>
        </form>
      </div>

      {/* Server-Backed Status Filter Tabs */}
      <nav
        aria-label="Filter status pesanan"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {STATUS_TABS.map((tab) => {
          const isActive = activeTab === tab.value;
          const count = tab.value === "ALL" ? totalCount : counts[tab.value] ?? 0;
          return (
            <Link
              key={tab.value}
              href={buildOrdersHref({ status: tab.value, q: searchQuery, page: 1 })}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
                isActive
                  ? "border-[#0284C7] bg-[#E0F2FE] text-[#0284C7]"
                  : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#0284C7]/50 hover:text-[#0F172A]"
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] tabular-nums",
                  isActive
                    ? "bg-[#0284C7] text-white"
                    : "bg-[#F1F5F9] text-[#475569]"
                )}
              >
                {count}
              </span>
            </Link>
          );
        })}
      </nav>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={cn(
            "rounded-xl border px-4 py-3 text-sm font-medium",
            feedback.type === "error"
              ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
              : "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]"
          )}
        >
          {feedback.text}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7]">
            <Package className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <h2 className="font-heading text-base font-semibold text-[#0F172A]">
            Tidak Ada Pesanan di Tab Ini
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Coba pilih tab status lain, ubah kata kunci pencarian, atau tunggu pesanan baru masuk.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const busy = pendingId === order.id;
            const canVerify =
              order.status === ORDER_STATUSES.WAITING_VERIFICATION ||
              order.status === ORDER_STATUSES.PENDING_PAYMENT;
            const canShip = order.status === ORDER_STATUSES.PROCESSING;
            const canComplete = order.status === ORDER_STATUSES.SHIPPED;
            const canCancel =
              order.status === ORDER_STATUSES.PENDING_PAYMENT ||
              order.status === ORDER_STATUSES.WAITING_VERIFICATION ||
              order.status === ORDER_STATUSES.PROCESSING;
            const totalQty = order.items.reduce((sum, item) => sum + item.quantity, 0);

            return (
              <article
                key={order.id}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5"
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-base font-bold tabular-nums text-[#0F172A]">
                        {order.orderNumber}
                      </h2>
                      <OrderStatusBadge status={order.status} />
                      {order.payment?.proofImageUrl &&
                        order.status === ORDER_STATUSES.WAITING_VERIFICATION && (
                          <span className="rounded-full bg-[#FCE7F3] px-2.5 py-0.5 text-[11px] font-semibold text-[#BE185D]">
                            Bukti Terunggah
                          </span>
                        )}
                    </div>

                    <p className="text-sm text-[#0F172A]">
                      <span className="font-medium">{order.customerName}</span> ·{" "}
                      <span className="tabular-nums text-[#64748B]">
                        {order.customerPhone}
                      </span>
                    </p>
                    <p className="text-xs text-[#64748B]">
                      {order.courierCode.toUpperCase()} {order.courierService} ·{" "}
                      {order.destinationLabel} · {totalQty} pcs ·{" "}
                      {formatShortDateTimeID(order.createdAt)}
                    </p>
                    {order.trackingNumber && (
                      <p className="text-xs font-semibold text-[#0284C7]">
                        Resi:{" "}
                        <span className="tabular-nums">{order.trackingNumber}</span>
                      </p>
                    )}
                    {order.payment?.rejectionReason && (
                      <p className="text-xs text-[#B91C1C]">
                        Alasan tolak sebelumnya: {order.payment.rejectionReason}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 lg:items-end">
                    <div className="lg:text-right">
                      <p className="text-[11px] uppercase tracking-wide text-[#64748B]">
                        Total Transfer
                      </p>
                      <p className="font-sans text-lg font-bold tabular-nums text-[#0F172A]">
                        {formatIDR(order.totalAmount)}
                      </p>
                      {order.uniqueCode > 0 && (
                        <p className="text-[11px] tabular-nums text-[#64748B]">
                          Termasuk kode unik +{formatIDR(order.uniqueCode)}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {canVerify && (
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          disabled={busy}
                          onClick={() => setVerifyOrder(order)}
                        >
                          <Eye className="h-4 w-4" strokeWidth={1.75} />
                          <span>
                            {order.payment?.proofImageUrl ? "Cek Bukti" : "Verifikasi"}
                          </span>
                        </Button>
                      )}

                      {canShip && (
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          disabled={busy}
                          onClick={() => {
                            setShipOrder(order);
                            setTrackingInput(order.trackingNumber ?? "");
                          }}
                        >
                          <Truck className="h-4 w-4" strokeWidth={1.75} />
                          <span>Input Resi</span>
                        </Button>
                      )}

                      {canComplete && (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          disabled={busy}
                          onClick={() => void handleComplete(order)}
                        >
                          {busy ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                          )}
                          <span>Selesaikan</span>
                        </Button>
                      )}

                      <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/pesanan/${order.orderNumber}/cetak`}>
                          <Printer className="h-4 w-4" strokeWidth={1.75} />
                          <span>Cetak A6</span>
                        </Link>
                      </Button>

                      {canCancel && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          onClick={() => setCancelTarget(order)}
                          className="text-[#B91C1C] hover:bg-[#FEE2E2]/70 hover:text-[#B91C1C]"
                        >
                          <XCircle className="h-4 w-4" strokeWidth={1.75} />
                          <span>Batalkan</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Server-Side Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3 sm:flex-row">
          <p className="text-xs tabular-nums text-[#64748B]">
            Halaman <strong className="text-[#0F172A]">{currentPage}</strong> dari{" "}
            <strong className="text-[#0F172A]">{totalPages}</strong> · Total{" "}
            <strong className="text-[#0F172A]">{filteredTotal}</strong> pesanan
          </p>
          <div className="flex items-center gap-2">
            {currentPage > 1 ? (
              <Button asChild variant="outline" size="sm">
                <Link
                  href={buildOrdersHref({
                    status: activeTab,
                    q: searchQuery,
                    page: currentPage - 1,
                  })}
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
                  <span>Sebelumnya</span>
                </Link>
              </Button>
            ) : (
              <Button variant="outline" size="sm" disabled>
                <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
                <span>Sebelumnya</span>
              </Button>
            )}

            {currentPage < totalPages ? (
              <Button asChild variant="outline" size="sm">
                <Link
                  href={buildOrdersHref({
                    status: activeTab,
                    q: searchQuery,
                    page: currentPage + 1,
                  })}
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </Button>
            ) : (
              <Button variant="outline" size="sm" disabled>
                <span>Berikutnya</span>
                <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Verify Payment Modal */}
      <VerifyPaymentModal
        order={verifyOrder}
        open={Boolean(verifyOrder)}
        onOpenChange={(open) => {
          if (!open) setVerifyOrder(null);
        }}
        onOrderUpdated={(updated) =>
          applyOrderUpdate(
            updated,
            `Status pesanan ${updated.orderNumber} diperbarui menjadi ${ORDER_STATUS_LABELS[updated.status]}.`
          )
        }
      />

      {/* Input Tracking Number Dialog */}
      <Dialog
        open={Boolean(shipOrder)}
        onOpenChange={(open) => {
          if (!open) {
            setShipOrder(null);
            setTrackingInput("");
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Input Nomor Resi Pengiriman</DialogTitle>
            <DialogDescription>
              Pesanan{" "}
              <span className="font-semibold tabular-nums text-[#0F172A]">
                {shipOrder?.orderNumber}
              </span>{" "}
              · {shipOrder?.courierCode.toUpperCase()} {shipOrder?.courierService}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleShipSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="tracking-number"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Nomor Resi
              </label>
              <Input
                id="tracking-number"
                value={trackingInput}
                onChange={(event) => setTrackingInput(event.target.value)}
                placeholder="Contoh: JNE123456789012"
                required
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShipOrder(null)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={pendingId === shipOrder?.id}
              >
                {pendingId === shipOrder?.id && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                <span>Simpan &amp; Tandai Dikirim</span>
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <Dialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Batalkan Pesanan?</DialogTitle>
            <DialogDescription>
              Pesanan{" "}
              <span className="font-semibold tabular-nums text-[#0F172A]">
                {cancelTarget?.orderNumber}
              </span>{" "}
              akan diubah menjadi <strong>Dibatalkan</strong> dan stok seluruh varian
              otomatis dikembalikan secara atomik &amp; idempotent.
              {cancelTarget?.status === ORDER_STATUSES.PROCESSING
                ? " Catatan: Pesanan ini sudah berstatus lunas; lakukan refund manual kepada pembeli jika diperlukan."
                : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCancelTarget(null)}
            >
              Kembali
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={pendingId === cancelTarget?.id}
              onClick={() => void handleConfirmCancel()}
            >
              {pendingId === cancelTarget?.id && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              <span>Ya, Batalkan &amp; Kembalikan Stok</span>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
