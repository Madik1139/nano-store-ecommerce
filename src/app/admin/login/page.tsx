import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isAdminRole, sanitizeRedirectPath } from "@/lib/domain/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Login Admin",
  robots: { index: false, follow: false },
};

interface AdminLoginPageProps {
  searchParams: Promise<{ callbackUrl?: string }>;
}

export default async function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  const session = await auth();
  if (session?.user && isAdminRole(session.user.role)) {
    redirect("/admin");
  }

  const params = await searchParams;
  const callbackUrl = sanitizeRedirectPath(params.callbackUrl, "/admin");
  const isNonAdminSignedIn = Boolean(session?.user && !isAdminRole(session.user.role));

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FBFF] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <Link
            href="/"
            className="mb-3 inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            <Image
              src="/logo.png"
              alt="Logo NANO STORE"
              width={44}
              height={44}
              className="h-11 w-11 rounded-full object-contain"
              priority
            />
          </Link>
          <h1 className="font-heading text-2xl font-bold text-[#0F172A]">
            Login Admin
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Masuk dengan akun administrator NANO STORE untuk mengelola toko.
          </p>
        </div>

        {isNonAdminSignedIn && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-[#FCD34D] bg-[#FEF3C7]/70 px-3.5 py-3 text-xs leading-relaxed text-[#92400E]"
          >
            Akun Anda saat ini terdaftar sebagai pelanggan. Silakan masuk menggunakan akun
            admin untuk membuka panel ini.
          </div>
        )}

        <AdminLoginForm callbackUrl={callbackUrl} />

        <div className="mt-6 border-t border-[#E2E8F0] pt-4 text-center">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#0284C7] hover:text-[#0369A1]"
          >
            Kembali ke Storefront
          </Link>
        </div>
      </div>
    </main>
  );
}
