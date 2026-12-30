import { Suspense } from "react";
import type { Metadata } from "next";
import { productService } from "@/lib/services/product-service";
import { parseCatalogSearchParams } from "@/lib/validations/catalog";
import { CatalogView } from "@/components/storefront/CatalogView";
import { ProductCardSkeleton } from "@/components/ui/skeleton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog Pakaian Anak Perempuan",
  description:
    "Jelajahi koleksi dress, atasan, setelan, serta rok & celana anak perempuan usia 5–12 tahun dari NANO STORE.",
};

interface CatalogPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function CatalogGridFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const rawParams = await searchParams;
  const parsedFilters = parseCatalogSearchParams(rawParams);
  const { products, categories, availableColors, showAdultTab } =
    await productService.getCatalogData(parsedFilters);

  return (
    <Suspense fallback={<CatalogGridFallback />}>
      <CatalogView
        products={products}
        categories={categories}
        availableColors={availableColors}
        initialFilters={parsedFilters}
        showAdultTab={showAdultTab}
      />
    </Suspense>
  );
}
