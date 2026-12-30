import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { adminContentService } from "@/lib/services/admin-content-service";
import { BannerManagerClient } from "@/components/admin/BannerManagerClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Banner Admin",
  robots: { index: false, follow: false },
};

export default async function AdminBannersPage() {
  await requireAdmin();
  const banners = await adminContentService.listBanners();

  return <BannerManagerClient initialBanners={banners} />;
}
