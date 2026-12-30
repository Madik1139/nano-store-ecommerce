import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildProductMetadata } from "@/lib/seo";
import { productService } from "@/lib/services/product-service";
import { ProductCard } from "@/components/storefront/ProductCard";
import { ProductDetailClient } from "@/components/storefront/ProductDetailClient";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await productService.getProductDetailData(slug);

  if (!data) {
    return {
      title: "Produk Tidak Ditemukan",
    };
  }

  return buildProductMetadata(data.product);
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;
  const data = await productService.getProductDetailData(slug);

  if (!data) {
    notFound();
  }

  return (
    <div className="pb-20 md:pb-0">
      <ProductDetailClient
        product={data.product}
        storeConfig={data.storeConfig}
      />

      {data.relatedProducts.length > 0 && (
        <section
          aria-labelledby="section-related-products"
          className="mx-auto mt-4 max-w-7xl border-t border-[#E2E8F0] px-4 pt-10 sm:px-6 lg:px-8"
        >
          <h2
            id="section-related-products"
            className="font-heading text-xl font-semibold text-[#0F172A] sm:text-2xl"
          >
            Koleksi Lainnya untuk Si Kecil
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {data.relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
