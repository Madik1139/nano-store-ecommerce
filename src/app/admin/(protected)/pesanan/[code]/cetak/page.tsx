import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { adminOrderService } from "@/lib/services/admin-order-service";
import { PrintLabel } from "@/components/admin/PrintLabel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cetak Label A6",
  robots: { index: false, follow: false },
};

interface AdminPrintOrderPageProps {
  params: Promise<{ code: string }>;
}

export default async function AdminPrintOrderPage({
  params,
}: AdminPrintOrderPageProps) {
  await requireAdmin();
  const { code } = await params;
  const printData = await adminOrderService.getOrderForPrint(code);

  if (!printData) {
    notFound();
  }

  return (
    <PrintLabel
      order={printData.order}
      storeName={printData.storeName}
      originLabel={printData.originLabel}
      whatsappNumber={printData.whatsappNumber}
    />
  );
}
