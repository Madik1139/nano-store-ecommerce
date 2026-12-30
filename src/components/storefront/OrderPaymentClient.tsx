"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  MessageCircle,
  Package,
  Truck,
  Upload,
} from "lucide-react";
import { submitPaymentProofAction } from "@/actions/order-actions";
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  UPLOAD_LIMITS,
  type OrderStatus,
} from "@/lib/constants";
import { formatIDR } from "@/lib/format";
import type { OrderPaymentPageDTO } from "@/lib/services/order-service";
import { useCountdown } from "@/hooks/use-countdown";
import { useRecentOrdersStore } from "@/store/recent-orders-store";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/ui/order-status-badge";

export interface OrderPaymentClientProps {
  initialOrder: OrderPaymentPageDTO;
}

const ALLOWED_UPLOAD_SET = new Set<string>(UPLOAD_LIMITS.ALLOWED_MIME_TYPES);

export function OrderPaymentClient({ initialOrder }: OrderPaymentClientProps) {
  const [order, setOrder] = useState<OrderPaymentPageDTO>(initialOrder);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const updateRecentOrderStatus = useRecentOrdersStore(
    (state) => state.updateRecentOrderStatus
  );

  const isPendingPayment = order.status === ORDER_STATUSES.PENDING_PAYMENT;
  const countdown = useCountdown(order.expiresAt, isPendingPayment);
  const effectivelyExpired =
    order.status === ORDER_STATUSES.EXPIRED ||
    (isPendingPayment && countdown.isExpired);
  const effectiveStatus: OrderStatus = effectivelyExpired
    ? ORDER_STATUSES.EXPIRED
    : order.status;

  useEffect(() => {
    updateRecentOrderStatus(order.orderNumber, effectiveStatus, {
      totalAmount: order.totalAmount,
      expiresAt: order.expiresAt,
    });
  }, [
    order.orderNumber,
    order.totalAmount,
    order.expiresAt,
    effectiveStatus,
    updateRecentOrderStatus,
  ]);

  const canUploadProof =
    !effectivelyExpired &&
    (order.status === ORDER_STATUSES.PENDING_PAYMENT ||
      order.status === ORDER_STATUSES.WAITING_VERIFICATION);

  async function copyToClipboard(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2000);
    } catch {
      setCopiedKey(null);
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    setUploadError(null);
    setUploadSuccess(null);
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (!ALLOWED_UPLOAD_SET.has(file.type)) {
      setSelectedFile(null);
      setUploadError("Format file harus JPG, PNG, atau WebP.");
      return;
    }

    if (file.size > UPLOAD_LIMITS.MAX_FILE_SIZE_BYTES) {
      setSelectedFile(null);
      setUploadError("Ukuran file maksimal 5MB.");
      return;
    }

    setSelectedFile(file);
  }

  async function handleUploadProof(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setUploadError(null);
    setUploadSuccess(null);

    if (!selectedFile) {
      setUploadError("Pilih foto atau tangkapan layar bukti transfer terlebih dahulu.");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("folder", "payment-proofs");
      formData.append("orderNumber", order.orderNumber);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const uploadJson = (await uploadRes.json()) as {
        ok: boolean;
        data?: { url: string };
        error?: { message?: string };
      };

      if (!uploadRes.ok || !uploadJson.ok || !uploadJson.data?.url) {
        setUploadError(
          uploadJson.error?.message ??
            "Gagal mengunggah gambar bukti transfer. Silakan coba lagi."
        );
        return;
      }

      const submitResult = await submitPaymentProofAction({
        orderNumber: order.orderNumber,
        proofImageUrl: uploadJson.data.url,
      });

      if (!submitResult.ok) {
        setUploadError(submitResult.error);
        return;
      }

      setOrder(submitResult.data);
      setSelectedFile(null);
      setUploadSuccess(
        "Bukti transfer berhasil diunggah! Admin NANO STORE akan segera memverifikasi pembayaran Anda."
      );
    } catch {
      setUploadError(
        "Terjadi gangguan jaringan saat mengunggah bukti transfer. Silakan coba lagi."
      );
    } finally {
      setIsUploading(false);
    }
  }

  const formattedTotal = formatIDR(order.totalAmount);
  const highlightLastThree =
    order.uniqueCode > 0 && formattedTotal.length > 3
      ? {
          prefix: formattedTotal.slice(0, -3),
          suffix: formattedTotal.slice(-3),
        }
      : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[#64748B]">
              Nomor Pesanan
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2.5">
              <h1 className="font-heading text-xl font-bold tabular-nums text-[#0F172A] sm:text-2xl">
                {order.orderNumber}
              </h1>
              <button
                type="button"
                onClick={() => copyToClipboard("orderNumber", order.orderNumber)}
                aria-label="Salin nomor pesanan"
                className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 text-xs font-medium text-[#0F172A] transition-colors hover:border-[#0284C7] hover:text-[#0284C7] cursor-pointer"
              >
                {copiedKey === "orderNumber" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#10B981]" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Salin</span>
                  </>
                )}
              </button>
              <OrderStatusBadge
                status={effectivelyExpired ? ORDER_STATUSES.EXPIRED : order.status}
              />
            </div>
          </div>

          {isPendingPayment && !countdown.isExpired && (
            <div className="rounded-xl border border-[#BAE6FD] bg-[#E0F2FE]/60 px-4 py-3 text-left sm:text-right">
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#0369A1] sm:justify-end">
                <Clock className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Sisa Waktu Pembayaran</span>
              </p>
              <p
                data-testid="payment-countdown"
                className="mt-0.5 font-sans text-xl font-bold tabular-nums text-[#0F172A]"
              >
                {countdown.formatted}
              </p>
            </div>
          )}
        </div>

        {/* Status Feedback Banners */}
        {effectivelyExpired && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#FEE2E2] bg-[#FEF2F2] p-4 text-sm text-[#B91C1C]"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.75} />
            <div>
              <p className="font-semibold">Batas waktu pembayaran telah berakhir.</p>
              <p className="mt-1 text-xs leading-relaxed">
                Pesanan ini otomatis kedaluwarsa dan stok telah dikembalikan ke katalog.
                Silakan buat pesanan baru jika masih menginginkan produk ini.
              </p>
            </div>
          </div>
        )}

        {order.payment?.status === PAYMENT_STATUSES.REJECTED &&
          order.payment.rejectionReason && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-sm text-[#92400E]"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.75} />
              <div>
                <p className="font-semibold">Bukti Transfer Perlu Diunggah Ulang</p>
                <p className="mt-1 text-xs leading-relaxed">
                  Alasan admin: {order.payment.rejectionReason}
                </p>
              </div>
            </div>
          )}

        {order.status === ORDER_STATUSES.WAITING_VERIFICATION && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] p-4 text-sm text-[#0369A1]"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.75} />
            <div>
              <p className="font-semibold">Bukti Transfer Sedang Diverifikasi</p>
              <p className="mt-1 text-xs leading-relaxed">
                Terima kasih! Admin NANO STORE sedang mengecek mutasi pembayaran Anda.
                Status pesanan akan otomatis berubah menjadi Sedang Diproses setelah
                disetujui.
              </p>
            </div>
          </div>
        )}

        {(order.status === ORDER_STATUSES.PROCESSING ||
          order.status === ORDER_STATUSES.SHIPPED ||
          order.status === ORDER_STATUSES.COMPLETED) && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-sm text-[#047857]"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.75} />
            <div className="flex-1">
              <p className="font-semibold">Pembayaran Lunas</p>
              <p className="mt-1 text-xs leading-relaxed">
                {order.trackingNumber
                  ? "Pesanan Anda telah dikirim. Gunakan nomor resi di bawah untuk melacak paket."
                  : "Pembayaran Anda sudah terverifikasi. Pesanan sedang disiapkan untuk pengiriman."}
              </p>
              {order.trackingNumber && (
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-[#0F172A]">
                  <Truck className="h-4 w-4 text-[#0284C7]" strokeWidth={1.75} />
                  <span className="text-xs text-[#64748B]">No. Resi:</span>
                  <span className="font-sans text-sm font-bold tabular-nums">
                    {order.trackingNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      copyToClipboard("tracking", order.trackingNumber ?? "")
                    }
                    className="ml-auto inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 text-xs font-medium text-[#0284C7] hover:bg-[#E0F2FE]/60 cursor-pointer"
                  >
                    {copiedKey === "tracking" ? "Tersalin" : "Salin Resi"}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Payment Instructions & Upload Proof */}
        <div className="space-y-6 lg:col-span-7">
          {!effectivelyExpired && (
            <>
              {/* Exact Transfer Total */}
              <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <p className="text-xs font-medium uppercase tracking-wide text-[#64748B]">
                  Total yang Harus Ditransfer
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <p
                    data-testid="payment-total-amount"
                    className="font-sans text-2xl font-bold tabular-nums text-[#0F172A] sm:text-3xl"
                  >
                    {highlightLastThree ? (
                      <>
                        {highlightLastThree.prefix}
                        <span className="rounded bg-[#E0F2FE] px-1 text-[#0284C7]">
                          {highlightLastThree.suffix}
                        </span>
                      </>
                    ) : (
                      formattedTotal
                    )}
                  </p>
                  <Button
                    type="button"
                    variant="outlineSky"
                    onClick={() =>
                      copyToClipboard("total", String(order.totalAmount))
                    }
                  >
                    {copiedKey === "total" ? (
                      <>
                        <Check className="h-4 w-4 text-[#10B981]" />
                        <span>Total Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>Salin Total</span>
                      </>
                    )}
                  </Button>
                </div>
                {order.uniqueCode > 0 && (
                  <p className="mt-2.5 text-xs leading-relaxed text-[#64748B]">
                    Mohon transfer tepat hingga 3 digit terakhir (kode unik{" "}
                    <span className="font-semibold tabular-nums text-[#0284C7]">
                      {order.uniqueCode}
                    </span>
                    ) agar pembayaran dapat diverifikasi lebih cepat.
                  </p>
                )}
              </section>

              {/* Bank Accounts */}
              {order.bankAccounts.length > 0 && (
                <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                  <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-[#0F172A]">
                    <Building2
                      className="h-4 w-4 text-[#0284C7]"
                      strokeWidth={1.75}
                    />
                    <span>Rekening Tujuan Transfer</span>
                  </h2>
                  <div className="mt-4 space-y-3">
                    {order.bankAccounts.map((bank) => {
                      const bankKey = `bank-${bank.bankName}-${bank.accountNumber}`;
                      return (
                        <div
                          key={bankKey}
                          className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] p-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <p className="font-heading text-sm font-bold text-[#0F172A]">
                              {bank.bankName}
                            </p>
                            <p className="mt-0.5 font-sans text-base font-semibold tabular-nums text-[#0284C7]">
                              {bank.accountNumber}
                            </p>
                            <p className="mt-0.5 text-xs text-[#64748B]">
                              a.n. {bank.accountHolder}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() =>
                              copyToClipboard(bankKey, bank.accountNumber)
                            }
                          >
                            {copiedKey === bankKey ? (
                              <>
                                <Check className="h-4 w-4 text-[#10B981]" />
                                <span>Tersalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-4 w-4" />
                                <span>Salin Rekening</span>
                              </>
                            )}
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Upload Payment Proof */}
              {canUploadProof && (
                <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                  <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-[#0F172A]">
                    <Upload className="h-4 w-4 text-[#0284C7]" strokeWidth={1.75} />
                    <span>
                      {order.payment?.proofImageUrl
                        ? "Perbarui Bukti Transfer"
                        : "Unggah Bukti Transfer"}
                    </span>
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                    Unggah foto struk ATM atau screenshot m-banking (format JPG, PNG,
                    atau WebP, maks. 5MB).
                  </p>

                  {order.payment?.proofImageUrl && (
                    <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] p-3">
                      <p className="mb-2 text-xs font-medium text-[#0F172A]">
                        Bukti Transfer Terunggah:
                      </p>
                      <div className="relative h-56 w-full overflow-hidden rounded-lg bg-white">
                        <Image
                          src={order.payment.proofImageUrl}
                          alt={`Bukti transfer ${order.orderNumber}`}
                          fill
                          sizes="(max-width: 768px) 100vw, 480px"
                          className="object-contain"
                        />
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleUploadProof} className="mt-4 space-y-3">
                    <div>
                      <label
                        htmlFor="payment-proof-file"
                        className="sr-only"
                      >
                        Pilih file bukti transfer
                      </label>
                      <input
                        id="payment-proof-file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="block min-h-[44px] w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F172A] file:mr-3 file:min-h-[32px] file:rounded-lg file:border-0 file:bg-[#E0F2FE] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#0284C7] hover:file:bg-[#BAE6FD] cursor-pointer"
                      />
                    </div>

                    {uploadError && (
                      <p
                        role="alert"
                        className="rounded-xl border border-[#FEE2E2] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
                      >
                        {uploadError}
                      </p>
                    )}

                    {uploadSuccess && (
                      <p
                        role="status"
                        className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#047857]"
                      >
                        {uploadSuccess}
                      </p>
                    )}

                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <Button
                        type="submit"
                        variant="primary"
                        disabled={isUploading || !selectedFile}
                        className="flex-1"
                      >
                        {isUploading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Mengunggah Bukti...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4" strokeWidth={1.75} />
                            <span>Kirim Bukti Transfer</span>
                          </>
                        )}
                      </Button>

                      {order.whatsappConfirmUrl && (
                        <Button asChild variant="outlineSky" className="flex-1">
                          <a
                            href={order.whatsappConfirmUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
                            <span>Konfirmasi via WhatsApp</span>
                          </a>
                        </Button>
                      )}
                    </div>
                  </form>
                </section>
              )}
            </>
          )}

          {effectivelyExpired && (
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="primary" size="lg">
                <Link href="/katalog">Belanja Lagi di Katalog</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/lacak">Lacak Pesanan Lain</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Right Column: Shipping & Itemized Order Summary */}
        <aside className="space-y-6 lg:col-span-5">
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-[#0F172A]">
              <Package className="h-4 w-4 text-[#0284C7]" strokeWidth={1.75} />
              <span>Detail Pesanan</span>
            </h2>

            <ul className="mt-4 divide-y divide-[#E2E8F0]">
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

            <div className="mt-4 space-y-2 border-t border-[#E2E8F0] pt-4 text-sm">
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
                <span className="font-heading font-bold text-[#0F172A]">Total</span>
                <span className="font-sans text-lg font-bold tabular-nums text-[#0284C7]">
                  {formatIDR(order.totalAmount)}
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <h2 className="font-heading text-sm font-semibold text-[#0F172A]">
              Alamat Pengiriman
            </h2>
            <p className="mt-2 text-sm font-medium text-[#0F172A]">
              {order.customerName}
            </p>
            <p className="text-xs tabular-nums text-[#64748B]">
              {order.customerPhone}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
              {order.shippingAddress}
            </p>
            <p className="mt-1 text-xs font-medium text-[#0284C7]">
              {order.destinationLabel}
            </p>
            {order.notes && (
              <p className="mt-3 rounded-xl bg-[#F8FBFF] px-3 py-2 text-xs text-[#64748B]">
                Catatan: {order.notes}
              </p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
