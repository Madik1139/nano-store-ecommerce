import Image from "next/image";
import Link from "next/link";
import { ExternalLink, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { POLICY_TEXT } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/domain/phone";
import type { CategoryDTO, StoreConfigDTO } from "@/lib/domain/types";

export interface FooterProps {
  storeConfig: StoreConfigDTO;
  categories: CategoryDTO[];
}

export function Footer({ storeConfig, categories }: FooterProps) {
  const whatsappHref = buildWhatsAppUrl(
    storeConfig.whatsappNumber,
    "Halo admin NANO STORE, saya ingin bertanya seputar koleksi pakaian anak."
  );

  return (
    <footer className="mt-16 border-t border-[#E2E8F0] bg-white text-[#0F172A]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/logo.png"
                alt="Logo NANO Official Shop"
                width={44}
                height={44}
                className="h-11 w-11 rounded-full object-contain"
              />
              <div>
                <p className="font-heading text-base font-bold tracking-tight text-[#0F172A]">
                  {storeConfig.storeName}
                </p>
                <p className="text-xs text-[#64748B]">Girls Fashion · Usia 5–12 Tahun</p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-[#64748B]">
              Pakaian anak perempuan dengan potongan rapi dan bahan adem yang nyaman dipakai harian
              maupun acara spesial keluarga.
            </p>
            <div className="flex items-start gap-2 text-xs text-[#64748B]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" strokeWidth={1.75} />
              <span>Dikirim dari {storeConfig.originLabel}</span>
            </div>
          </div>

          {/* Categories & Store Links */}
          <div>
            <h3 className="font-heading text-sm font-semibold text-[#0F172A]">Belanja</h3>
            <ul className="mt-3.5 space-y-2 text-sm text-[#64748B]">
              <li>
                <Link
                  href="/katalog"
                  className="inline-flex min-h-[32px] items-center transition-colors hover:text-[#0284C7]"
                >
                  Semua Koleksi
                </Link>
              </li>
              {categories.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/katalog?category=${encodeURIComponent(category.slug)}`}
                    className="inline-flex min-h-[32px] items-center transition-colors hover:text-[#0284C7]"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/lacak"
                  className="inline-flex min-h-[32px] items-center transition-colors hover:text-[#0284C7]"
                >
                  Track Order / Lacak Pesanan
                </Link>
              </li>
            </ul>
          </div>

          {/* Official Channels */}
          <div>
            <h3 className="font-heading text-sm font-semibold text-[#0F172A]">
              Kanal Resmi NANO STORE
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-[#64748B]">
              <li>
                <a
                  href={storeConfig.shopeeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-2 transition-colors hover:text-[#0284C7]"
                >
                  <span>Shopee Official (storenano)</span>
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              </li>
              <li>
                <a
                  href={storeConfig.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-2 transition-colors hover:text-[#0284C7]"
                >
                  <span>TikTok Official</span>
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
              </li>
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FBFF] px-3.5 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#0284C7] hover:text-[#0284C7]"
                >
                  <MessageCircle className="h-4 w-4 text-[#10B981]" strokeWidth={1.75} />
                  <span>Chat WhatsApp Admin</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Return & Order Policy */}
          <div className="space-y-3">
            <h3 className="font-heading text-sm font-semibold text-[#0F172A]">
              Kebijakan Pesanan &amp; Retur
            </h3>
            <p className="text-xs leading-relaxed text-[#64748B]">
              {storeConfig.returnPolicyText}
            </p>
            <div className="rounded-xl border border-[#FCE7F3] bg-[#FCE7F3]/50 p-3 text-xs leading-relaxed text-[#9D174D]">
              <div className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#EC4899]" strokeWidth={1.75} />
                <span>{POLICY_TEXT.NO_CANCEL_REMINDER}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#E2E8F0] pt-6 text-xs text-[#64748B] sm:flex-row">
          <p>© {new Date().getFullYear()} {storeConfig.storeName}. Seluruh hak cipta dilindungi.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <p>Official Boutique Storefront · Pakaian Anak Perempuan 5–12 Tahun</p>
            <span aria-hidden="true" className="hidden text-[#CBD5E1] sm:inline">
              ·
            </span>
            <Link
              href="/admin"
              className="inline-flex min-h-[44px] items-center px-1.5 font-medium text-[#64748B] transition-colors hover:text-[#0284C7]"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
