import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { adminProductService } from "@/lib/services/admin-product-service";
import { ProductFormClient } from "@/components/admin/ProductFormClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit Produk",
  robots: { index: false, follow: false },
};

interface AdminEditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminEditProductPage({
  params,
}: AdminEditProductPageProps) {
  await requireAdmin();
  const { id } = await params;
  const { product, categories, sizeChartTemplates } =
    await adminProductService.getProductEditorData(id);

  if (!product) {
    notFound();
  }

  return (
    <ProductFormClient
      initialProduct={product}
      categories={categories}
      sizeChartTemplates={sizeChartTemplates}
    />
  );
}
