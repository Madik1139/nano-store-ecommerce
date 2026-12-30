import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/constants";
import { Badge, type BadgeProps } from "@/components/ui/badge";

const STATUS_VARIANT_MAP: Record<OrderStatus, NonNullable<BadgeProps["variant"]>> = {
  PENDING_PAYMENT: "warning",
  WAITING_VERIFICATION: "new",
  PROCESSING: "new",
  SHIPPED: "softPink",
  COMPLETED: "success",
  CANCELLED: "danger",
  EXPIRED: "neutral",
};

export interface OrderStatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
  return (
    <Badge variant={STATUS_VARIANT_MAP[status]} className={className}>
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  );
}
