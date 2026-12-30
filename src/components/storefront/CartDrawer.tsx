"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { POLICY_TEXT } from "@/lib/constants";
import { formatIDR } from "@/lib/format";
import {
  selectCartItemCount,
  selectCartSubtotal,
  useCartStore,
} from "@/store/cart-store";
import {
  selectActivePendingOrder,
  useRecentOrdersStore,
} from "@/store/recent-orders-store";
import { ActiveOrderNotice } from "@/components/storefront/ActiveOrderNotice";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export function CartDrawer() {
  const items = useCartStore((state) => state.items);
  const isOpen = useCartStore((state) => state.isOpen);
  const setOpen = useCartStore((state) => state.setOpen);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const recentOrders = useRecentOrdersStore((state) => state.orders);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const itemCount = selectCartItemCount(items);
  const subtotal = selectCartSubtotal(items);
  const activeOrder = mounted
    ? selectActivePendingOrder(recentOrders)
    : null;

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex flex-col p-0">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <span>Keranjang Belanja</span>
            <span className="rounded-full bg-[#E0F2FE] px-2 py-0.5 font-sans text-xs font-semibold tabular-nums text-[#0284C7]">
              {itemCount}
            </span>
          </SheetTitle>
          <SheetDescription>
            Periksa kembali warna dan ukuran sebelum melanjutkan ke Checkout.
          </SheetDescription>
        </SheetHeader>

        {activeOrder && (
          <ActiveOrderNotice
            order={activeOrder}
            variant="compact"
            onNavigate={() => setOpen(false)}
          />
        )}

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7]">
              <ShoppingBag className="h-6 w-6" strokeWidth={1.75} />
            </div>
            <h3 className="font-heading text-base font-semibold text-[#0F172A]">
              Keranjang Belanja Masih Kosong
            </h3>
            <p className="mt-1.5 max-w-xs text-sm text-[#64748B]">
              Yuk jelajahi koleksi dress, atasan, dan setelan anak perempuan usia 5–12 tahun.
            </p>
            <SheetClose asChild>
              <Button asChild variant="primary" className="mt-6">
                <Link href="/katalog">Jelajahi Katalog</Link>
              </Button>
            </SheetClose>
          </div>
        ) : (
          <>
            <div className="flex-1 divide-y divide-[#E2E8F0] overflow-y-auto px-5">
              {items.map((item) => {
                const isAtMax = item.quantity >= item.maxStock;
                return (
                  <div key={item.variantId} className="flex gap-3.5 py-4">
                    <Link
                      href={`/produk/${item.slug}`}
                      onClick={() => setOpen(false)}
                      className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FBFF]"
                    >
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/produk/${item.slug}`}
                            onClick={() => setOpen(false)}
                            className="line-clamp-2 font-heading text-sm font-semibold text-[#0F172A] hover:text-[#0284C7]"
                          >
                            {item.productName}
                          </Link>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
                            <span
                              className="inline-block h-3 w-3 rounded-full border border-[#CBD5E1]"
                              style={{ backgroundColor: item.colorHex }}
                              aria-hidden="true"
                            />
                            <span>{item.colorName}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {item.sizeLabel}
                              {item.ageLabel ? ` (${item.ageLabel})` : ""}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          aria-label={`Hapus ${item.productName} dari keranjang`}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#64748B] transition-colors hover:bg-[#FEE2E2]/60 hover:text-[#EF4444] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-xl border border-[#E2E8F0] bg-[#F8FBFF]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                            aria-label={`Kurangi jumlah ${item.productName}`}
                            className="inline-flex h-11 w-10 items-center justify-center text-[#0F172A] transition-colors hover:text-[#0284C7] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" strokeWidth={2} />
                          </button>
                          <span
                            data-testid={`cart-qty-${item.variantId}`}
                            className="min-w-[28px] text-center text-sm font-semibold tabular-nums text-[#0F172A]"
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                            disabled={isAtMax}
                            aria-label={`Tambah jumlah ${item.productName}`}
                            className="inline-flex h-11 w-10 items-center justify-center text-[#0F172A] transition-colors hover:text-[#0284C7] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="font-sans text-sm font-semibold tabular-nums text-[#0F172A]">
                            {formatIDR(item.price * item.quantity)}
                          </p>
                          {isAtMax && (
                            <p className="text-[11px] text-[#B45309]">
                              Maks. stok ({item.maxStock})
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-3 border-t border-[#E2E8F0] bg-[#F8FBFF] p-5 pb-safe">
              <div className="flex items-start gap-2 rounded-xl border border-[#FCE7F3] bg-white px-3 py-2.5 text-xs text-[#64748B]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EC4899]" strokeWidth={1.75} />
                <span>{POLICY_TEXT.NO_CANCEL_REMINDER}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-[#64748B]">Subtotal ({itemCount} item)</span>
                <span
                  data-testid="cart-subtotal"
                  className="font-sans text-lg font-bold tabular-nums text-[#0F172A]"
                >
                  {formatIDR(subtotal)}
                </span>
              </div>
              <p className="text-xs text-[#64748B]">
                Ongkos kirim dihitung otomatis di halaman Checkout.
              </p>

              <SheetClose asChild>
                <Button asChild variant="primary" size="lg" className="w-full">
                  <Link href="/checkout">Lanjut ke Checkout</Link>
                </Button>
              </SheetClose>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
