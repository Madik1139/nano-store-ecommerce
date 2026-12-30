import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut, Store } from "lucide-react";
import { signOutToAdminLoginAction } from "@/actions/auth-actions";
import { requireAdmin } from "@/lib/auth";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let admin;
  try {
    admin = await requireAdmin();
  } catch (error) {
    if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
      redirect("/admin/login");
    }
    throw error;
  }

  return (
    <div className="min-h-screen bg-[#F8FBFF]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/admin" className="flex min-h-[44px] items-center gap-2.5">
            <Image
              src="/logo.png"
              alt="Logo NANO STORE"
              width={36}
              height={36}
              className="h-9 w-9 rounded-full object-contain"
            />
            <div className="leading-tight">
              <p className="font-heading text-sm font-bold text-[#0F172A] sm:text-base">
                NANO STORE
              </p>
              <p className="text-[11px] font-medium text-[#0284C7]">Panel Admin</p>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden text-xs text-[#64748B] sm:inline">{admin.email}</span>
            <Button asChild variant="outline" size="sm">
              <Link href="/">
                <Store className="h-4 w-4" strokeWidth={1.75} />
                <span className="hidden sm:inline">Lihat Toko</span>
              </Link>
            </Button>
            <form action={signOutToAdminLoginAction}>
              <Button type="submit" variant="ghost" size="sm">
                <LogOut className="h-4 w-4" strokeWidth={1.75} />
                <span>Keluar</span>
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
