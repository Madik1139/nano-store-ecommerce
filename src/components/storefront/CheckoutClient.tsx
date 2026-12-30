"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BookmarkCheck,
  Building2,
  CreditCard,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { createOrderAction } from "@/actions/checkout-actions";
import type { ShippingArea, ShippingRate } from "@/lib/adapters/shipping/types";
import {
  PAYMENT_PROVIDERS,
  POLICY_TEXT,
  type PaymentProviderType,
} from "@/lib/constants";
import { calculateTotalWeightGram } from "@/lib/domain/shipping";
import { formatIDR, formatWeight } from "@/lib/format";
import type { SavedAddressDTO } from "@/lib/repositories/address-repository";
import type { CheckoutContextDTO } from "@/lib/services/checkout-service";
import { useShippingRates } from "@/hooks/use-shipping-lookup";
import {
  selectCartItemCount,
  selectCartSubtotal,
  useCartStore,
} from "@/store/cart-store";
import {
  resolveRecentOrderStatus,
  selectActivePendingOrder,
  useRecentOrdersStore,
} from "@/store/recent-orders-store";
import { ActiveOrderNotice } from "@/components/storefront/ActiveOrderNotice";
import { ShippingAreaCombobox } from "@/components/storefront/ShippingAreaCombobox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface CheckoutClientProps {
  context: CheckoutContextDTO;
}

export function CheckoutClient({ context }: CheckoutClientProps) {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const recentOrders = useRecentOrdersStore((state) => state.orders);
  const addRecentOrder = useRecentOrdersStore((state) => state.addRecentOrder);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const defaultAddress = useMemo(
    () =>
      context.savedAddresses.find((addr) => addr.isDefault) ??
      context.savedAddresses[0] ??
      null,
    [context.savedAddresses]
  );

  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    defaultAddress?.id ?? ""
  );
  const [customerName, setCustomerName] = useState(
    defaultAddress?.recipientName ?? context.user?.name ?? ""
  );
  const [customerPhone, setCustomerPhone] = useState(defaultAddress?.phone ?? "");
  const [customerEmail, setCustomerEmail] = useState(context.user?.email ?? "");
  const [shippingAddress, setShippingAddress] = useState(
    defaultAddress?.addressLine ?? ""
  );
  const [destinationSubdistrictId, setDestinationSubdistrictId] = useState(
    defaultAddress?.subdistrictId ?? ""
  );
  const [destinationLabel, setDestinationLabel] = useState(
    defaultAddress?.destinationLabel ?? ""
  );
  const [postalCode, setPostalCode] = useState(defaultAddress?.postalCode ?? "");
  const [notes, setNotes] = useState("");
  const [saveAddress, setSaveAddress] = useState(false);
  const [addressLabel, setAddressLabel] = useState("Rumah");

  const defaultPaymentMethod: PaymentProviderType = context.manualTransferEnabled
    ? PAYMENT_PROVIDERS.MANUAL
    : PAYMENT_PROVIDERS.MIDTRANS;
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentProviderType>(defaultPaymentMethod);
  const [selectedRateKey, setSelectedRateKey] = useState<string>("");
  const [confirmNoCancel, setConfirmNoCancel] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const itemCount = selectCartItemCount(items);
  const subtotal = selectCartSubtotal(items);
  const totalWeightGram = useMemo(
    () =>
      calculateTotalWeightGram(
        items.map((item) => ({
          weightGram: item.weightGram,
          quantity: item.quantity,
        }))
      ),
    [items]
  );

  const {
    rates,
    isLoading: isLoadingRates,
    error: ratesError,
    refetch: refetchRates,
  } = useShippingRates(destinationSubdistrictId, totalWeightGram);

  // Auto-select cheapest rate when rates load
  useEffect(() => {
    if (rates.length === 0) {
      setSelectedRateKey("");
      return;
    }

    const exists = rates.some(
      (rate) => `${rate.courierCode}:${rate.service}` === selectedRateKey
    );
    if (!exists) {
      const first = rates[0];
      if (first) {
        setSelectedRateKey(`${first.courierCode}:${first.service}`);
      }
    }
  }, [rates, selectedRateKey]);

  const selectedRate: ShippingRate | null = useMemo(
    () =>
      rates.find(
        (rate) => `${rate.courierCode}:${rate.service}` === selectedRateKey
      ) ?? null,
    [rates, selectedRateKey]
  );

  const estimatedTotal = subtotal + (selectedRate?.cost ?? 0);

  function applySavedAddress(address: SavedAddressDTO) {
    setSelectedAddressId(address.id);
    setCustomerName(address.recipientName);
    setCustomerPhone(address.phone);
    setShippingAddress(address.addressLine);
    setDestinationSubdistrictId(address.subdistrictId);
    setDestinationLabel(address.destinationLabel);
    setPostalCode(address.postalCode);
    setSaveAddress(false);
  }

  function handleSelectArea(area: ShippingArea) {
    setSelectedAddressId("");
    setDestinationSubdistrictId(area.id);
    setDestinationLabel(area.label);
    if (area.postalCode) {
      setPostalCode(area.postalCode);
    }
  }

  function handleClearArea() {
    setSelectedAddressId("");
    setDestinationSubdistrictId("");
    setDestinationLabel("");
    setSelectedRateKey("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    if (!confirmNoCancel) {
      setSubmitError(
        "Harap centang persetujuan kebijakan pesanan sebelum menekan Buat Pesanan."
      );
      return;
    }

    if (!destinationSubdistrictId || !selectedRate) {
      setSubmitError("Pilih kecamatan tujuan dan layanan kurir terlebih dahulu.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createOrderAction({
        items: items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
        customerName,
        customerPhone,
        customerEmail: customerEmail || "",
        shippingAddress,
        destinationSubdistrictId,
        destinationLabel,
        postalCode,
        courierCode: selectedRate.courierCode,
        courierService: selectedRate.service,
        paymentMethod,
        notes,
        confirmNoCancel: true,
        saveAddress: Boolean(context.user && saveAddress && !selectedAddressId),
        addressLabel: saveAddress ? addressLabel : undefined,
      });

      if (!result.ok) {
        setSubmitError(result.error);
        return;
      }

      addRecentOrder({
        orderNumber: result.data.orderNumber,
        totalAmount: result.data.totalAmount,
        status: resolveRecentOrderStatus(result.data.status),
        expiresAt: result.data.expiresAt,
        createdAt: new Date().toISOString(),
      });
      clearCart();
      router.push(`/pesanan/${result.data.orderNumber}`);
    } catch {
      setSubmitError("Terjadi gangguan saat membuat pesanan. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (items.length === 0) {
    const activeOrder = mounted
      ? selectActivePendingOrder(recentOrders)
      : null;

    return (
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-14 sm:px-6">
        {activeOrder && (
          <ActiveOrderNotice order={activeOrder} variant="card" />
        )}

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7]">
            <ShoppingBag className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <h1 className="font-heading text-2xl font-bold text-[#0F172A]">
            Keranjang Belanja Kosong
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
            Tambahkan baju anak perempuan favorit si kecil ke keranjang terlebih
            dahulu sebelum melanjutkan ke halaman Checkout.
          </p>
          <div className="mt-6 flex justify-center">
            <Button asChild variant="primary" size="lg">
              <Link href="/katalog">Jelajahi Katalog</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#0F172A] sm:text-3xl">
            Checkout Pesanan
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Dikirim dari {context.originLabel} · Batas pembayaran{" "}
            <span className="font-medium tabular-nums text-[#0F172A]">
              {context.paymentExpiryHours} jam
            </span>
          </p>
        </div>
        {!context.user && (
          <Link
            href="/akun"
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#0284C7] hover:underline"
          >
            Punya akun? Masuk untuk pakai alamat tersimpan
          </Link>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Customer Info, Address, Shipping, Payment */}
        <div className="space-y-6 lg:col-span-7">
          {/* Saved Addresses (Logged-in Customer) */}
          {context.savedAddresses.length > 0 && (
            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-[#0F172A]">
                  <BookmarkCheck className="h-4 w-4 text-[#0284C7]" strokeWidth={1.75} />
                  <span>Pilih Alamat Tersimpan</span>
                </h2>
                <Link
                  href="/akun"
                  className="text-xs font-medium text-[#0284C7] hover:underline"
                >
                  Kelola Alamat
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {context.savedAddresses.map((addr) => {
                  const isActive = selectedAddressId === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => applySavedAddress(addr)}
                      className={`min-h-[44px] rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                        isActive
                          ? "border-[#0284C7] bg-[#E0F2FE]/40"
                          : "border-[#E2E8F0] bg-white hover:border-[#38BDF8]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-heading text-sm font-semibold text-[#0F172A]">
                          {addr.label}
                        </span>
                        {addr.isDefault && <Badge variant="new">Utama</Badge>}
                      </div>
                      <p className="mt-1 text-xs font-medium text-[#0F172A]">
                        {addr.recipientName} · {addr.phone}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-[#64748B]">
                        {addr.addressLine}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-[#0284C7]">
                        {addr.destinationLabel}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Recipient & Address Form */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-[#0F172A]">
              <MapPin className="h-4 w-4 text-[#0284C7]" strokeWidth={1.75} />
              <span>Data Penerima &amp; Alamat Pengiriman</span>
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-medium text-[#0F172A]"
                >
                  Nama Lengkap Penerima <span className="text-[#EF4444]">*</span>
                </label>
                <Input
                  id="checkout-name"
                  name="customerName"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Ibu Rina Kartika"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-medium text-[#0F172A]"
                >
                  Nomor WhatsApp Aktif <span className="text-[#EF4444]">*</span>
                </label>
                <Input
                  id="checkout-phone"
                  name="customerPhone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="081234567890"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="checkout-email"
                  className="block text-xs font-medium text-[#0F172A]"
                >
                  Email (Opsional — untuk tautan riwayat pesanan di Akun)
                </label>
                <Input
                  id="checkout-email"
                  name="customerEmail"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="nama@email.com"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="destination-search"
                  className="block text-xs font-medium text-[#0F172A]"
                >
                  Kecamatan / Kelurahan / Kota Tujuan{" "}
                  <span className="text-[#EF4444]">*</span>
                </label>
                <ShippingAreaCombobox
                  id="destination-search"
                  selectedId={destinationSubdistrictId}
                  selectedLabel={destinationLabel}
                  onSelect={handleSelectArea}
                  onClear={handleClearArea}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-medium text-[#0F172A]"
                >
                  Alamat Lengkap (Jalan, No. Rumah, RT/RW, Patokan){" "}
                  <span className="text-[#EF4444]">*</span>
                </label>
                <textarea
                  id="checkout-address"
                  name="shippingAddress"
                  required
                  rows={3}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Jl. Melati Indah Blok B2 No. 14, RT 03/RW 05, dekat Masjid Al-Ikhlas"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] transition-colors focus-visible:border-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/40"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-postal"
                  className="block text-xs font-medium text-[#0F172A]"
                >
                  Kode Pos
                </label>
                <Input
                  id="checkout-postal"
                  name="postalCode"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="17510"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-notes"
                  className="block text-xs font-medium text-[#0F172A]"
                >
                  Catatan untuk Penjual (Opsional)
                </label>
                <Input
                  id="checkout-notes"
                  name="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Bungkus rapi untuk kado"
                />
              </div>
            </div>

            {context.user && !selectedAddressId && (
              <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] p-3.5">
                <label className="flex min-h-[44px] items-center gap-3 text-sm text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveAddress}
                    onChange={(e) => setSaveAddress(e.target.checked)}
                    className="h-5 w-5 rounded border-[#CBD5E1] accent-[#0284C7]"
                  />
                  <span>Simpan alamat ini ke Buku Alamat akun saya</span>
                </label>
                {saveAddress && (
                  <div className="mt-2 pl-8">
                    <Input
                      value={addressLabel}
                      onChange={(e) => setAddressLabel(e.target.value)}
                      placeholder="Label alamat (misal: Rumah, Kantor)"
                      aria-label="Label alamat tersimpan"
                    />
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Shipping Service Selection */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-[#0F172A]">
                <Truck className="h-4 w-4 text-[#0284C7]" strokeWidth={1.75} />
                <span>Pilih Layanan Pengiriman</span>
              </h2>
              <span className="text-xs font-medium tabular-nums text-[#64748B]">
                Berat: {formatWeight(totalWeightGram)}
              </span>
            </div>

            {!destinationSubdistrictId ? (
              <div className="mt-4 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FBFF] px-4 py-5 text-center text-sm text-[#64748B]">
                Pilih kecamatan / kota tujuan terlebih dahulu untuk menghitung ongkos
                kirim otomatis.
              </div>
            ) : isLoadingRates ? (
              <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] px-4 py-6 text-sm text-[#64748B]">
                <Loader2 className="h-4 w-4 animate-spin text-[#0284C7]" />
                <span>Menghitung ongkos kirim...</span>
              </div>
            ) : ratesError ? (
              <div
                role="alert"
                className="mt-4 flex flex-col items-start justify-between gap-3 rounded-xl border border-[#FEE2E2] bg-[#FEF2F2] p-4 sm:flex-row sm:items-center"
              >
                <p className="text-sm text-[#B91C1C]">{ratesError}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={refetchRates}
                >
                  <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Coba Lagi</span>
                </Button>
              </div>
            ) : rates.length === 0 ? (
              <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] px-4 py-5 text-center text-sm text-[#64748B]">
                Layanan ekspedisi belum tersedia untuk tujuan ini. Coba pilih kecamatan
                terdekat.
              </div>
            ) : (
              <div className="mt-4 space-y-2.5" role="radiogroup" aria-label="Pilih kurir">
                {rates.map((rate) => {
                  const key = `${rate.courierCode}:${rate.service}`;
                  const isSelected = selectedRateKey === key;
                  return (
                    <label
                      key={key}
                      className={`flex min-h-[56px] items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors cursor-pointer ${
                        isSelected
                          ? "border-[#0284C7] bg-[#E0F2FE]/45"
                          : "border-[#E2E8F0] bg-white hover:border-[#38BDF8]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="shippingRate"
                          value={key}
                          checked={isSelected}
                          onChange={() => setSelectedRateKey(key)}
                          className="h-4 w-4 accent-[#0284C7]"
                        />
                        <div>
                          <p className="font-heading text-sm font-semibold text-[#0F172A]">
                            {rate.courierCode.toUpperCase()} — {rate.service}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {rate.description}
                            {rate.etd ? ` · Estimasi ${rate.etd}` : ""}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-sans text-sm font-bold tabular-nums text-[#0F172A]">
                        {formatIDR(rate.cost)}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </section>

          {/* Payment Method Selection */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-[#0F172A]">
              <CreditCard className="h-4 w-4 text-[#0284C7]" strokeWidth={1.75} />
              <span>Metode Pembayaran</span>
            </h2>

            <div className="mt-4 space-y-2.5">
              {context.manualTransferEnabled && (
                <label
                  className={`flex min-h-[56px] items-start gap-3 rounded-xl border px-4 py-3.5 transition-colors cursor-pointer ${
                    paymentMethod === PAYMENT_PROVIDERS.MANUAL
                      ? "border-[#0284C7] bg-[#E0F2FE]/45"
                      : "border-[#E2E8F0] bg-white hover:border-[#38BDF8]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={PAYMENT_PROVIDERS.MANUAL}
                    checked={paymentMethod === PAYMENT_PROVIDERS.MANUAL}
                    onChange={() => setPaymentMethod(PAYMENT_PROVIDERS.MANUAL)}
                    className="mt-1 h-4 w-4 accent-[#0284C7]"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Building2 className="h-4 w-4 text-[#0284C7]" strokeWidth={1.75} />
                      <span className="font-heading text-sm font-semibold text-[#0F172A]">
                        Transfer Bank Manual
                      </span>
                      <Badge variant="new">Direkomendasikan</Badge>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                      Transfer ke rekening resmi NANO STORE lalu unggah bukti bayar di
                      halaman instruksi pesanan.
                      {context.uniqueCodeEnabled
                        ? " Sistem akan menambahkan kode unik 3 digit agar verifikasi lebih cepat."
                        : ""}
                    </p>
                  </div>
                </label>
              )}

              {context.midtransEnabled && (
                <label
                  className={`flex min-h-[56px] items-start gap-3 rounded-xl border px-4 py-3.5 transition-colors cursor-pointer ${
                    paymentMethod === PAYMENT_PROVIDERS.MIDTRANS
                      ? "border-[#0284C7] bg-[#E0F2FE]/45"
                      : "border-[#E2E8F0] bg-white hover:border-[#38BDF8]"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={PAYMENT_PROVIDERS.MIDTRANS}
                    checked={paymentMethod === PAYMENT_PROVIDERS.MIDTRANS}
                    onChange={() => setPaymentMethod(PAYMENT_PROVIDERS.MIDTRANS)}
                    className="mt-1 h-4 w-4 accent-[#0284C7]"
                  />
                  <div className="flex-1">
                    <span className="font-heading text-sm font-semibold text-[#0F172A]">
                      Pembayaran Otomatis (QRIS / Virtual Account — Midtrans)
                    </span>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                      Verifikasi pembayaran otomatis tanpa perlu unggah bukti transfer.
                    </p>
                  </div>
                </label>
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Order Summary + No-Cancel Policy Confirmation + CTA */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
            <h2 className="font-heading text-base font-semibold text-[#0F172A]">
              Ringkasan Pesanan ({itemCount} item)
            </h2>

            <ul className="divide-y divide-[#E2E8F0]">
              {items.map((item) => (
                <li key={item.variantId} className="flex gap-3 py-3 first:pt-0">
                  <div className="relative aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FBFF]">
                    <Image
                      src={item.imageUrl}
                      alt={item.productName}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-heading text-sm font-semibold text-[#0F172A]">
                      {item.productName}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      {item.colorName} · {item.sizeLabel}
                      {item.ageLabel ? ` (${item.ageLabel})` : ""} × {item.quantity}
                    </p>
                    <p className="mt-1 font-sans text-sm font-semibold tabular-nums text-[#0F172A]">
                      {formatIDR(item.price * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-2 border-t border-[#E2E8F0] pt-4 text-sm">
              <div className="flex items-center justify-between text-[#64748B]">
                <span>Subtotal Produk</span>
                <span className="font-medium tabular-nums text-[#0F172A]">
                  {formatIDR(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#64748B]">
                <span>
                  Ongkos Kirim{" "}
                  {selectedRate
                    ? `(${selectedRate.courierCode.toUpperCase()} ${selectedRate.service})`
                    : ""}
                </span>
                <span className="font-medium tabular-nums text-[#0F172A]">
                  {selectedRate ? formatIDR(selectedRate.cost) : "—"}
                </span>
              </div>
              {paymentMethod === PAYMENT_PROVIDERS.MANUAL &&
                context.uniqueCodeEnabled && (
                  <div className="flex items-center justify-between text-[#64748B]">
                    <span>Kode Unik (3 digit)</span>
                    <span className="text-xs font-medium text-[#0284C7]">
                      Otomatis saat order dibuat
                    </span>
                  </div>
                )}
              <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-3">
                <span className="font-heading text-base font-bold text-[#0F172A]">
                  Estimasi Total
                </span>
                <span
                  data-testid="checkout-total"
                  className="font-sans text-xl font-bold tabular-nums text-[#0284C7]"
                >
                  {formatIDR(estimatedTotal)}
                </span>
              </div>
            </div>

            {/* Mandatory Store Policy Box */}
            <div className="rounded-xl border border-[#FBCFE8] bg-[#FCE7F3]/45 p-4">
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#BE185D]"
                  strokeWidth={2}
                />
                <p className="text-xs font-medium leading-relaxed text-[#9D174D]">
                  {POLICY_TEXT.NO_CANCEL_REMINDER}
                </p>
              </div>
              <label className="mt-3 flex min-h-[44px] items-start gap-2.5 text-xs leading-relaxed text-[#0F172A] cursor-pointer">
                <input
                  type="checkbox"
                  name="confirmNoCancel"
                  checked={confirmNoCancel}
                  onChange={(e) => setConfirmNoCancel(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 rounded border-[#CBD5E1] accent-[#0284C7]"
                />
                <span>{POLICY_TEXT.CHECKOUT_CONFIRMATION_LABEL}</span>
              </label>
            </div>

            {submitError && (
              <div
                role="alert"
                className="rounded-xl border border-[#FEE2E2] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#B91C1C]"
              >
                {submitError}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSubmitting || !confirmNoCancel || !selectedRate}
              className="w-full"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memproses Pesanan...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                  <span>Buat Pesanan Sekarang</span>
                </>
              )}
            </Button>

            <p className="text-center text-[11px] leading-relaxed text-[#64748B]">
              Stok akan dikunci khusus untuk Anda selama {context.paymentExpiryHours}{" "}
              jam setelah pesanan dibuat.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
