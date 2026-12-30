"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, XCircle, ZoomIn, ZoomOut } from "lucide-react";
import {
  approvePaymentAction,
  rejectPaymentAction,
} from "@/actions/admin-order-actions";
import { ORDER_STATUSES } from "@/lib/constants";
import { formatIDR } from "@/lib/format";
import type { AdminOrderDetailDTO } from "@/lib/repositories/admin-order-repository";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface VerifyPaymentModalProps {
  order: AdminOrderDetailDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOrderUpdated: (updated: AdminOrderDetailDTO) => void;
}

export function VerifyPaymentModal({
  order,
  open,
  onOpenChange,
  onOrderUpdated,
}: VerifyPaymentModalProps) {
  const [zoomed, setZoomed] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function resetState() {
    setZoomed(false);
    setShowRejectForm(false);
    setRejectionReason("");
    setErrorMsg(null);
  }

  async function handleApprove() {
    if (!order) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    const result = await approvePaymentAction({ orderId: order.id });
    setIsSubmitting(false);

    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }

    onOrderUpdated(result.data);
    resetState();
    onOpenChange(false);
  }

  async function handleReject() {
    if (!order) return;
    const trimmed = rejectionReason.trim();
    if (trimmed.length < 5) {
      setErrorMsg("Alasan penolakan wajib diisi minimal 5 karakter.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    const result = await rejectPaymentAction({
      orderId: order.id,
      rejectionReason: trimmed,
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }

    onOrderUpdated(result.data);
    resetState();
    onOpenChange(false);
  }

  const canReject = order?.status === ORDER_STATUSES.WAITING_VERIFICATION;
  const canApprove =
    order?.status === ORDER_STATUSES.WAITING_VERIFICATION ||
    order?.status === ORDER_STATUSES.PENDING_PAYMENT;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) resetState();
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-w-3xl">
        {order && (
          <>
            <DialogHeader>
              <DialogTitle>Verifikasi Bukti Pembayaran</DialogTitle>
              <DialogDescription>
                Pesanan{" "}
                <span className="font-semibold tabular-nums text-[#0F172A]">
                  {order.orderNumber}
                </span>{" "}
                · {order.customerName} ({order.customerPhone})
              </DialogDescription>
            </DialogHeader>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Proof Image Preview */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                    Bukti Transfer
                  </p>
                  {order.payment?.proofImageUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setZoomed((prev) => !prev)}
                    >
                      {zoomed ? (
                        <>
                          <ZoomOut className="h-4 w-4" strokeWidth={1.75} />
                          <span>Perkecil</span>
                        </>
                      ) : (
                        <>
                          <ZoomIn className="h-4 w-4" strokeWidth={1.75} />
                          <span>Perbesar</span>
                        </>
                      )}
                    </Button>
                  )}
                </div>

                {order.payment?.proofImageUrl ? (
                  <div className="max-h-[380px] overflow-auto rounded-xl border border-[#E2E8F0] bg-[#F8FBFF]">
                    {/* Using native img so external proof URLs zoom smoothly without Next domain mismatch */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={order.payment.proofImageUrl}
                      alt={`Bukti transfer ${order.orderNumber}`}
                      className={
                        zoomed
                          ? "w-[180%] max-w-none cursor-zoom-out"
                          : "h-auto w-full object-contain cursor-zoom-in"
                      }
                      onClick={() => setZoomed((prev) => !prev)}
                    />
                  </div>
                ) : (
                  <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FBFF] p-4 text-center text-sm text-[#64748B]">
                    Pembeli belum mengunggah foto bukti transfer.
                  </div>
                )}
              </div>

              {/* Amount Breakdown & Action */}
              <div className="flex flex-col justify-between gap-4">
                <div className="space-y-4">
                  <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] p-4 text-sm">
                    <div className="flex items-center justify-between text-[#64748B]">
                      <span>Subtotal Produk</span>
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
                    <div className="flex items-center justify-between text-[#64748B]">
                      <span>Kode Unik</span>
                      <span className="rounded-full bg-[#FCE7F3] px-2 py-0.5 text-xs font-semibold tabular-nums text-[#BE185D]">
                        +{formatIDR(order.uniqueCode)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-2.5 text-base font-bold text-[#0F172A]">
                      <span>Total Transfer</span>
                      <span className="tabular-nums text-[#0284C7]">
                        {formatIDR(order.totalAmount)}
                      </span>
                    </div>
                  </div>

                  {order.payment?.bankAccounts && order.payment.bankAccounts.length > 0 && (
                    <div className="space-y-1.5 text-xs text-[#64748B]">
                      <p className="font-semibold uppercase tracking-wide">
                        Rekening Tujuan Saat Order
                      </p>
                      {order.payment.bankAccounts.map((bank) => (
                        <p
                          key={`${bank.bankName}-${bank.accountNumber}`}
                          className="tabular-nums text-[#0F172A]"
                        >
                          {bank.bankName} · {bank.accountNumber} ({bank.accountHolder})
                        </p>
                      ))}
                    </div>
                  )}

                  {order.payment?.rejectionReason && (
                    <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
                      <span className="font-semibold">Alasan penolakan sebelumnya:</span>{" "}
                      {order.payment.rejectionReason}
                    </div>
                  )}

                  {canApprove && !order.payment?.proofImageUrl && !showRejectForm && (
                    <div
                      role="note"
                      className="flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs leading-relaxed text-[#92400E]"
                    >
                      <AlertTriangle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]"
                        strokeWidth={1.75}
                      />
                      <span>
                        Belum ada bukti transfer yang diunggah di web. Pastikan mutasi
                        rekening masuk sudah dicek (misalnya melalui konfirmasi WhatsApp)
                        sebelum menekan <strong>Approve &amp; Proses</strong>.
                      </span>
                    </div>
                  )}

                  {showRejectForm && (
                    <div className="space-y-2">
                      <label
                        htmlFor="rejection-reason"
                        className="block text-xs font-semibold text-[#0F172A]"
                      >
                        Alasan Penolakan (wajib diisi)
                      </label>
                      <textarea
                        id="rejection-reason"
                        rows={3}
                        value={rejectionReason}
                        onChange={(event) => setRejectionReason(event.target.value)}
                        placeholder="Contoh: Nominal transfer kurang kode unik atau gambar bukti tidak terbaca."
                        className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#EF4444] focus:outline-none focus:ring-2 focus:ring-[#FCA5A5]"
                      />
                    </div>
                  )}

                  {errorMsg && (
                    <p
                      role="alert"
                      className="rounded-xl bg-[#FEE2E2] px-3 py-2 text-xs font-medium text-[#B91C1C]"
                    >
                      {errorMsg}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                  {canReject && !showRejectForm && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isSubmitting}
                      onClick={() => {
                        setShowRejectForm(true);
                        setErrorMsg(null);
                      }}
                      className="border-[#FECACA] text-[#B91C1C] hover:border-[#EF4444] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                    >
                      <XCircle className="h-4 w-4" strokeWidth={1.75} />
                      <span>Tolak Bukti</span>
                    </Button>
                  )}

                  {showRejectForm && (
                    <>
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={isSubmitting}
                        onClick={() => {
                          setShowRejectForm(false);
                          setErrorMsg(null);
                        }}
                      >
                        Batal
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        disabled={isSubmitting}
                        onClick={() => void handleReject()}
                      >
                        {isSubmitting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <XCircle className="h-4 w-4" strokeWidth={1.75} />
                        )}
                        <span>Kirim Penolakan</span>
                      </Button>
                    </>
                  )}

                  {canApprove && !showRejectForm && (
                    <Button
                      type="button"
                      variant="primary"
                      disabled={isSubmitting}
                      onClick={() => void handleApprove()}
                    >
                      {isSubmitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                      )}
                      <span>Approve &amp; Proses</span>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
