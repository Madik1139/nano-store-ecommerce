import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { adminProductService } from "@/lib/services/admin-product-service";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Produk Admin",
  robots: { index: false, follow: false },
};

export default async function AdminProductsPage() {
  await requireAdmin();
  const { products, categories, sizeChartTemplates } =
    await adminProductService.getProductsPageData();

  return (
    <AdminProductsClient
      initialProducts={products}
      categories={categories}
      sizeChartTemplates={sizeChartTemplates}
    />
  );
}
