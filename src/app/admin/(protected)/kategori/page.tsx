import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { adminContentService } from "@/lib/services/admin-content-service";
import { CategoryManagerClient } from "@/components/admin/CategoryManagerClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kategori Admin",
  robots: { index: false, follow: false },
};

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const categories = await adminContentService.listCategories();

  return <CategoryManagerClient initialCategories={categories} />;
}
