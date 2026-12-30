import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { adminProductService } from "@/lib/services/admin-product-service";
import { ProductFormClient } from "@/components/admin/ProductFormClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tambah Produk",
  robots: { index: false, follow: false },
};

export default async function AdminNewProductPage() {
  await requireAdmin();
  const { categories, sizeChartTemplates } =
    await adminProductService.getProductEditorData();

  return (
    <ProductFormClient
      categories={categories}
      sizeChartTemplates={sizeChartTemplates}
    />
  );
}
