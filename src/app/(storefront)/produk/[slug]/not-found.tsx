import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProductNotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7]">
        <SearchX className="h-6 w-6" strokeWidth={1.75} />
      </div>
      <h1 className="font-heading text-2xl font-bold text-[#0F172A]">
        Produk Tidak Ditemukan
      </h1>
      <p className="mt-2 text-sm text-[#64748B]">
        Maaf, produk yang Anda cari mungkin sudah tidak tersedia atau alamat tautannya berubah.
      </p>
      <Button asChild variant="primary" className="mt-6">
        <Link href="/katalog">Kembali ke Katalog</Link>
      </Button>
    </div>
  );
}
