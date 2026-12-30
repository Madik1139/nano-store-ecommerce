"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  PackageSearch,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import type { CategoryDTO } from "@/lib/domain/types";
import { cn } from "@/lib/utils";
import { selectCartItemCount, useCartStore } from "@/store/cart-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export interface NavbarProps {
  categories: CategoryDTO[];
  isAdmin?: boolean;
}

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog" },
  { href: "/lacak", label: "Lacak Pesanan" },
  { href: "/akun", label: "Akun" },
] as const;

export function Navbar({ categories, isAdmin = false }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const openCart = useCartStore((state) => state.openCart);

  const [mounted, setMounted] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const cartCount = mounted ? selectCartItemCount(items) : 0;

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileSearchOpen(false);
    if (trimmed) {
      router.push(`/katalog?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/katalog");
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6 lg:px-8">
        {/* Left: Mobile Menu + Brand Logo */}
        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Buka menu navigasi"
                className="lg:hidden"
              >
                <Menu className="h-5 w-5" strokeWidth={1.75} />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2.5">
                  <Image
                    src="/logo.png"
                    alt="Logo NANO STORE"
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-full object-contain"
                  />
                  <span>NANO STORE</span>
                </SheetTitle>
                <SheetDescription>Pakaian anak perempuan usia 5–12 tahun</SheetDescription>
              </SheetHeader>

              <nav aria-label="Menu utama mobile" className="flex flex-1 flex-col gap-1 p-4">
                {NAV_LINKS.map((link) => {
                  const isActive =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);
                  return (
                    <SheetClose asChild key={link.href}>
                      <Link
                        href={link.href}
                        className={cn(
                          "flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-[#E0F2FE] text-[#0284C7]"
                            : "text-[#0F172A] hover:bg-[#F8FBFF]"
                        )}
                      >
                        {link.label}
                      </Link>
                    </SheetClose>
                  );
                })}

                {isAdmin && (
                  <SheetClose asChild>
                    <Link
                      href="/admin"
                      className="mt-1 flex min-h-[44px] items-center gap-2 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-3.5 text-sm font-semibold text-[#0284C7] transition-colors hover:bg-[#E0F2FE]"
                    >
                      <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                      <span>Panel Admin</span>
                    </Link>
                  </SheetClose>
                )}

                <div className="my-3 border-t border-[#E2E8F0]" />
                <p className="px-3.5 pb-1 font-heading text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Kategori
                </p>
                {categories.map((category) => (
                  <SheetClose asChild key={category.id}>
                    <Link
                      href={`/katalog?category=${encodeURIComponent(category.slug)}`}
                      className="flex min-h-[44px] items-center rounded-xl px-3.5 text-sm text-[#0F172A] transition-colors hover:bg-[#F8FBFF] hover:text-[#0284C7]"
                    >
                      {category.name}
                    </Link>
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>

          <Link
            href="/"
            className="flex min-h-[44px] items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] rounded-xl pr-1"
          >
            <Image
              src="/logo.png"
              alt="NANO Official Shop"
              width={40}
              height={40}
              priority
              className="h-9 w-9 shrink-0 rounded-full object-contain sm:h-10 sm:w-10"
            />
            <div className="flex flex-col leading-none">
              <span className="font-heading text-base font-bold tracking-tight text-[#0F172A] sm:text-lg">
                NANO STORE
              </span>
              <span className="hidden text-[11px] font-medium text-[#64748B] sm:inline">
                Girls Fashion · 5–12 Thn
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Desktop Navigation */}
        <nav aria-label="Menu utama" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.slice(0, 2).map((link) => {
            const isActive =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "inline-flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-[#E0F2FE] text-[#0284C7]"
                    : "text-[#0F172A] hover:bg-[#F8FBFF] hover:text-[#0284C7]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="Cari produk"
          className="hidden max-w-sm flex-1 items-center md:flex"
        >
          <div className="relative w-full">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              strokeWidth={1.75}
            />
            <Input
              id="navbar-search-desktop"
              name="q"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Cari dress, blouse, setelan..."
              aria-label="Cari nama produk atau bahan"
              className="h-11 bg-[#F8FBFF] pl-10 pr-4 text-sm"
            />
          </div>
        </form>

        {/* Right Actions: Mobile Search + Track + Account + Cart */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={mobileSearchOpen ? "Tutup pencarian" : "Buka pencarian"}
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            className="md:hidden"
          >
            {mobileSearchOpen ? (
              <X className="h-5 w-5" strokeWidth={1.75} />
            ) : (
              <Search className="h-5 w-5" strokeWidth={1.75} />
            )}
          </Button>

          <Link
            href="/lacak"
            aria-label="Lacak Pesanan"
            className={cn(
              "hidden min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-sm font-medium transition-colors lg:inline-flex",
              pathname.startsWith("/lacak")
                ? "bg-[#E0F2FE] text-[#0284C7]"
                : "text-[#0F172A] hover:bg-[#F8FBFF] hover:text-[#0284C7]"
            )}
          >
            <PackageSearch className="h-4 w-4" strokeWidth={1.75} />
            <span>Lacak</span>
          </Link>

          {isAdmin && (
            <Link
              href="/admin"
              aria-label="Panel Admin"
              className={cn(
                "hidden min-h-[44px] items-center gap-1.5 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-3 text-sm font-semibold text-[#0284C7] transition-colors hover:bg-[#E0F2FE] sm:inline-flex",
                pathname.startsWith("/admin") && "border-[#0284C7] bg-[#E0F2FE]"
              )}
            >
              <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
              <span className="hidden lg:inline">Panel Admin</span>
            </Link>
          )}

          <Link
            href="/akun"
            aria-label="Akun"
            className={cn(
              "hidden min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-sm font-medium transition-colors sm:inline-flex",
              pathname.startsWith("/akun")
                ? "bg-[#E0F2FE] text-[#0284C7]"
                : "text-[#0F172A] hover:bg-[#F8FBFF] hover:text-[#0284C7]"
            )}
          >
            <User className="h-4 w-4" strokeWidth={1.75} />
            <span className="hidden lg:inline">Akun</span>
          </Link>

          <Button
            type="button"
            variant="outline"
            onClick={openCart}
            aria-label={`Buka keranjang belanja${cartCount > 0 ? `, ${cartCount} item` : ""}`}
            className="relative min-h-[44px] min-w-[44px] gap-2 px-3 sm:px-3.5"
          >
            <ShoppingBag className="h-5 w-5 text-[#0F172A]" strokeWidth={1.75} />
            <span className="hidden text-sm font-medium text-[#0F172A] sm:inline">Cart</span>
            {cartCount > 0 && (
              <span
                data-testid="cart-badge-count"
                className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#EC4899] px-1.5 font-sans text-[11px] font-bold tabular-nums text-white"
              >
                {cartCount}
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Expandable Mobile Search Bar */}
      {mobileSearchOpen && (
        <div className="border-t border-[#E2E8F0] bg-white px-4 py-3 md:hidden">
          <form onSubmit={handleSearchSubmit} role="search" className="flex gap-2">
            <Input
              id="navbar-search-mobile"
              name="q"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Cari dress, atasan, setelan..."
              aria-label="Cari produk di NANO STORE"
              autoFocus
              className="bg-[#F8FBFF]"
            />
            <Button type="submit" variant="primary" className="shrink-0 px-4">
              Cari
            </Button>
          </form>
        </div>
      )}
    </header>
  );
}
