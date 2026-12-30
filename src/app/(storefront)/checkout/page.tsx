import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { POLICY_TEXT } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export default function CheckoutPlaceholderPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7]">
          <ShoppingBag className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <h1 className="font-heading text-2xl font-bold text-[#0F172A]">Checkout</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
          Halaman Checkout lengkap (cek ongkir otomatis RajaOngkir V2, konfirmasi kebijakan pesanan,
          dan pembayaran Transfer Manual) akan diaktifkan pada Fase 3.
        </p>
        <p className="mt-4 rounded-xl bg-[#FCE7F3]/50 px-4 py-3 text-xs text-[#9D174D]">
          {POLICY_TEXT.NO_CANCEL_REMINDER}
        </p>
        <div className="mt-6 flex justify-center">
          <Button asChild variant="primary">
            <Link href="/katalog">Kembali ke Katalog</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
