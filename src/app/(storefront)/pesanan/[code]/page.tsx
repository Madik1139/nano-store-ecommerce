import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getOrderService } from "@/lib/services/order-service";
import { OrderPaymentClient } from "@/components/storefront/OrderPaymentClient";

interface OrderPaymentPageProps {
  params: Promise<{ code: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: OrderPaymentPageProps): Promise<Metadata> {
  const { code } = await params;
  return {
    title: `Pesanan ${code.toUpperCase()}`,
    robots: { index: false, follow: false },
  };
}

export default async function OrderPaymentPage({
  params,
}: OrderPaymentPageProps) {
  const { code } = await params;
  const order = await getOrderService().getOrderPaymentDetail(code);

  if (!order) {
    notFound();
  }

  return <OrderPaymentClient initialOrder={order} />;
}
