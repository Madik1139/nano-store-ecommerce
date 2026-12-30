import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, Star } from "lucide-react";
import { AGE_SHORTCUTS, AUDIENCES } from "@/lib/constants";
import { productService } from "@/lib/services/product-service";
import { AudienceSwitcher } from "@/components/storefront/AudienceSwitcher";
import { HeroBanner } from "@/components/storefront/HeroBanner";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Button } from "@/components/ui/button";

const CATEGORY_PREVIEW_IMAGES: Record<string, string> = {
  dress: "/images/products/dress-clara-sky.jpg",
  atasan: "/images/products/top-hana-ivory.jpg",
  setelan: "/images/products/set-naira-sky.jpg",
  "rok-celana": "/images/products/skirt-mika-denim.jpg",
};

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const {
    heroBanner,
    categories,
    newArrivals,
    bestSellers,
    showAdultTab,
    storeConfig,
  } = await productService.getHomepageData();

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Hero Banner */}
      {heroBanner && <HeroBanner banner={heroBanner} />}

      {/* Optional Audience Switcher (Hidden automatically when 0 active adult products exist) */}
      {showAdultTab && (
        <div className="mx-auto flex max-w-7xl justify-center px-4 sm:px-6 lg:px-8">
          <AudienceSwitcher
            showAdultTab={showAdultTab}
            activeAudience={AUDIENCES.KIDS_GIRL}
          />
        </div>
      )}

      {/* Age Shortcuts (5-6, 7-8, 9-10, 11-12 Thn) */}
      <section aria-labelledby="section-age-shortcuts" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#0284C7]">
              Belanja Lebih Cepat
            </p>
            <h2
              id="section-age-shortcuts"
              className="mt-1 font-heading text-xl font-semibold leading-[1.3] text-[#0F172A] sm:text-2xl"
            >
              Pilih Berdasarkan Usia Anak
            </h2>
          </div>
          <Link
            href="/katalog"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:text-[#0369A1]"
          >
            <span>Lihat Semua Ukuran</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {AGE_SHORTCUTS.map((age) => (
            <Link
              key={age.id}
              href={`/katalog?age=${encodeURIComponent(age.id)}`}
              className="group flex min-h-[84px] flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-4 transition-all hover:border-[#38BDF8] hover:shadow-sm"
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="whitespace-nowrap font-heading text-[15px] font-bold text-[#0F172A] group-hover:text-[#0284C7] sm:text-lg">
                  {age.label}
                </span>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[#E0F2FE] px-2 py-0.5 font-heading text-[11px] font-semibold text-[#0284C7] sm:px-2.5">
                  Size {age.sizeHint}
                </span>
              </div>
              <p className="mt-2 text-xs tabular-nums text-[#64748B]">{age.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Category Grid */}
      <section aria-labelledby="section-categories" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#EC4899]">
              Kategori Pilihan
            </p>
            <h2
              id="section-categories"
              className="mt-1 font-heading text-xl font-semibold leading-[1.3] text-[#0F172A] sm:text-2xl"
            >
              Temukan Gaya Favorit Si Kecil
            </h2>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
          {categories.map((category) => {
            const previewImage =
              CATEGORY_PREVIEW_IMAGES[category.slug] ?? "/images/products/dress-clara-sky.jpg";
            return (
              <Link
                key={category.id}
                href={`/katalog?category=${encodeURIComponent(category.slug)}`}
                className="group overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white transition-shadow duration-200 hover:shadow-md"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F8FBFF]">
                  <Image
                    src={previewImage}
                    alt={`Kategori ${category.name}`}
                    fill
                    sizes="(max-width: 1023px) 50vw, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 p-3.5 sm:p-4">
                  <div className="min-w-0">
                    <h3 className="font-heading text-sm font-semibold text-[#0F172A] group-hover:text-[#0284C7] sm:text-base">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-[#64748B]">
                        {category.description}
                      </p>
                    )}
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#64748B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0284C7]"
                    strokeWidth={1.75}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* New Arrival Section */}
      <section aria-labelledby="section-new-arrival" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#0284C7]">
              Baru Tiba
            </p>
            <h2
              id="section-new-arrival"
              className="mt-1 font-heading text-xl font-semibold leading-[1.3] text-[#0F172A] sm:text-2xl"
            >
              New Arrival
            </h2>
          </div>
          <Link
            href="/katalog?tag=new"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:text-[#0369A1]"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Best Seller Section */}
      <section aria-labelledby="section-best-seller" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[#B45309]">
              <Star className="h-3.5 w-3.5 fill-[#FBBF24] text-[#FBBF24]" strokeWidth={1.75} />
              <span>Favorit Para Ibu</span>
            </p>
            <h2
              id="section-best-seller"
              className="mt-1 font-heading text-xl font-semibold leading-[1.3] text-[#0F172A] sm:text-2xl"
            >
              Best Seller
            </h2>
          </div>
          <Link
            href="/katalog?tag=bestseller"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:text-[#0369A1]"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Official Store Notice Band */}
      <section aria-label="Kanal resmi NANO STORE" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#EC4899]">
              Official Storefront
            </p>
            <h2 className="mt-1.5 font-heading text-lg font-semibold text-[#0F172A] sm:text-xl">
              Belanja Langsung dari Web Resmi atau Kunjungi Toko Shopee Kami
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
              Seluruh stok NANO STORE disinkronkan secara rutin. Butuh bantuan memilih ukuran?
              Gunakan fitur Size Chart di setiap produk atau hubungi admin kami.
            </p>
          </div>
          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
            <Button asChild variant="primary">
              <Link href="/katalog">Jelajahi Semua Koleksi</Link>
            </Button>
            <Button asChild variant="outline">
              <a
                href={storeConfig.shopeeUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Shopee Official</span>
                <ExternalLink className="h-4 w-4" strokeWidth={1.75} />
              </a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
