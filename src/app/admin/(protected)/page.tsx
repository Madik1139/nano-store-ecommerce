import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel Admin",
  robots: { index: false, follow: false },
};

export default async function AdminHomePage() {
  const admin = await requireAdmin();

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0F2FE] text-[#0284C7]">
          <ShieldCheck className="h-6 w-6" strokeWidth={1.75} />
        </div>
        <h1 className="mt-4 font-heading text-2xl font-bold text-[#0F172A]">
          Selamat Datang, {admin.name}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
          Autentikasi dan proteksi server-side untuk area <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-xs text-[#0F172A]">/admin</code> sudah aktif.
          Modul manajemen produk, verifikasi pesanan, konten banner, serta pengaturan toko akan
          dilengkapi pada tahap CMS berikutnya.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="primary">
            <Link href="/admin/pesanan">Lihat Daftar Pesanan</Link>
          </Button>
          <Button asChild variant="outlineSky">
            <Link href="/katalog">Buka Katalog Toko</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Kembali ke Beranda</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
