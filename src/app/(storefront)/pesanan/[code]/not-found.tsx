import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OrderNotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7]">
          <PackageSearch className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <h1 className="font-heading text-2xl font-bold text-[#0F172A]">
          Pesanan Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
          Nomor pesanan yang Anda buka tidak tersedia. Pastikan kode pesanan sudah
          benar atau cek status melalui halaman Lacak Pesanan.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild variant="primary">
            <Link href="/lacak">Lacak Pesanan</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/katalog">Kembali ke Katalog</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
