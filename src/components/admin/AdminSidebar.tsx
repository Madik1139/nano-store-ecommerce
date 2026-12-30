"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FolderTree,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Store,
} from "lucide-react";
import { signOutToAdminLoginAction } from "@/actions/auth-actions";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export interface AdminSidebarProps {
  adminName: string;
  adminEmail: string;
}

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
}

const ADMIN_NAV_ITEMS: readonly NavItem[] = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard, exact: true },
  { href: "/admin/pesanan", label: "Pesanan", icon: ShoppingBag },
  { href: "/admin/produk", label: "Produk", icon: Package },
  { href: "/admin/kategori", label: "Kategori", icon: FolderTree },
  { href: "/admin/banner", label: "Banner", icon: ImageIcon },
  { href: "/admin/pengaturan", label: "Pengaturan", icon: Settings },
];

function isRouteActive(pathname: string, item: NavItem): boolean {
  if (item.exact) {
    return pathname === item.href;
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function SidebarNavLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Navigasi Admin" className="space-y-1">
      {ADMIN_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isRouteActive(pathname, item);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-[#E0F2FE] text-[#0284C7]"
                : "text-[#475569] hover:bg-[#F8FBFF] hover:text-[#0F172A]"
            )}
          >
            <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarFooter({ adminName, adminEmail }: AdminSidebarProps) {
  return (
    <div className="mt-auto space-y-3 border-t border-[#E2E8F0] pt-4">
      <div className="px-2">
        <p className="truncate font-heading text-xs font-semibold text-[#0F172A]">
          {adminName}
        </p>
        <p className="truncate text-[11px] text-[#64748B]">{adminEmail}</p>
      </div>
      <div className="space-y-1">
        <Link
          href="/"
          className="flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-[#475569] transition-colors hover:bg-[#F8FBFF] hover:text-[#0284C7]"
        >
          <Store className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
          <span>Lihat Toko</span>
        </Link>
        <form action={signOutToAdminLoginAction}>
          <button
            type="submit"
            className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-[#475569] transition-colors hover:bg-[#FEE2E2]/60 hover:text-[#B91C1C] cursor-pointer"
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
            <span>Keluar</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminSidebar({ adminName, adminEmail }: AdminSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile Header + Drawer */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-4 lg:hidden print:hidden">
        <div className="flex items-center gap-2.5">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label="Buka menu navigasi admin"
                className="shrink-0"
              >
                <Menu className="h-5 w-5" strokeWidth={1.75} />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] p-4">
              <SheetHeader className="border-b border-[#E2E8F0] px-1 pb-4 pt-0">
                <div className="flex items-center gap-2.5">
                  <Image
                    src="/logo.png"
                    alt="Logo NANO STORE"
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-full object-contain"
                  />
                  <div>
                    <SheetTitle className="text-sm font-bold">NANO STORE</SheetTitle>
                    <p className="text-[11px] font-medium text-[#0284C7]">Panel Admin</p>
                  </div>
                </div>
              </SheetHeader>
              <div className="flex flex-1 flex-col pt-4">
                <SidebarNavLinks
                  pathname={pathname}
                  onNavigate={() => setMobileOpen(false)}
                />
                <SidebarFooter adminName={adminName} adminEmail={adminEmail} />
              </div>
            </SheetContent>
          </Sheet>

          <Link href="/admin" className="flex min-h-[44px] items-center gap-2">
            <Image
              src="/logo.png"
              alt="Logo NANO STORE"
              width={32}
              height={32}
              className="h-8 w-8 rounded-full object-contain"
            />
            <div className="leading-tight">
              <p className="font-heading text-sm font-bold text-[#0F172A]">NANO STORE</p>
              <p className="text-[11px] font-medium text-[#0284C7]">Panel Admin</p>
            </div>
          </Link>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href="/">
            <Store className="h-4 w-4" strokeWidth={1.75} />
            <span className="sr-only sm:not-sr-only">Toko</span>
          </Link>
        </Button>
      </header>

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-[#E2E8F0] lg:bg-white lg:p-4 print:hidden">
        <Link href="/admin" className="mb-6 flex min-h-[44px] items-center gap-2.5 px-1">
          <Image
            src="/logo.png"
            alt="Logo NANO STORE"
            width={40}
            height={40}
            className="h-10 w-10 rounded-full object-contain"
          />
          <div className="leading-tight">
            <p className="font-heading text-base font-bold text-[#0F172A]">NANO STORE</p>
            <p className="text-[11px] font-medium text-[#0284C7]">Panel Admin</p>
          </div>
        </Link>

        <SidebarNavLinks pathname={pathname} />
        <SidebarFooter adminName={adminName} adminEmail={adminEmail} />
      </aside>
    </>
  );
}
