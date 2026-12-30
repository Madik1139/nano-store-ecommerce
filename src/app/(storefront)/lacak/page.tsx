import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TrackOrderPlaceholderPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7]">
          <PackageSearch className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <h1 className="font-heading text-2xl font-bold text-[#0F172A]">Lacak Pesanan</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
          Fitur Track Order menggunakan nomor pesanan dan nomor WhatsApp pembeli akan diaktifkan
          bersamaan dengan alur Checkout pada Fase 3.
        </p>
        <div className="mt-6 flex justify-center">
          <Button asChild variant="primary">
            <Link href="/katalog">Jelajahi Katalog</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
