import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { adminContentService } from "@/lib/services/admin-content-service";
import { StoreSettingsClient } from "@/components/admin/StoreSettingsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pengaturan Toko",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  await requireAdmin();
  const { settings, bankAccounts } = await adminContentService.getSettingsPageData();

  return (
    <StoreSettingsClient
      initialSettings={settings}
      initialBankAccounts={bankAccounts}
    />
  );
}
