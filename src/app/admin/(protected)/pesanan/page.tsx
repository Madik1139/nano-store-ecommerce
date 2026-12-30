import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { adminOrderService } from "@/lib/services/admin-order-service";
import { adminOrderStatusFilterSchema } from "@/lib/validations/admin";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pesanan Admin",
  robots: { index: false, follow: false },
};

interface AdminOrdersPageProps {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}

export default async function AdminOrdersPage({ searchParams }: AdminOrdersPageProps) {
  await requireAdmin();
  const params = await searchParams;
  const parsedStatus = adminOrderStatusFilterSchema.safeParse(params.status);
  const activeFilter = parsedStatus.success ? parsedStatus.data : undefined;
  const searchQuery = params.q?.trim() ?? "";
  const parsedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const {
    orders,
    statusCounts,
    totalFilteredCount,
    page: currentPage,
    totalPages,
    expiredCount,
  } = await adminOrderService.listOrdersDetailed({
    status: activeFilter,
    q: searchQuery,
    page,
  });

  return (
    <AdminOrdersClient
      initialOrders={orders}
      initialStatusCounts={statusCounts}
      activeFilter={activeFilter}
      searchQuery={searchQuery}
      currentPage={currentPage}
      totalPages={totalPages}
      totalFilteredCount={totalFilteredCount}
      expiredCount={expiredCount}
    />
  );
}
