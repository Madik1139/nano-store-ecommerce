import type { OrderStatus } from "@/lib/constants";
import { InvalidOrderTransitionError } from "@/lib/errors";

export const ALLOWED_ORDER_TRANSITIONS: Readonly<Record<OrderStatus, readonly OrderStatus[]>> = {
  PENDING_PAYMENT: ["WAITING_VERIFICATION", "PROCESSING", "EXPIRED", "CANCELLED"],
  WAITING_VERIFICATION: ["PROCESSING", "PENDING_PAYMENT", "CANCELLED", "EXPIRED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
  EXPIRED: [],
};

export function canTransitionOrderStatus(current: OrderStatus, next: OrderStatus): boolean {
  return ALLOWED_ORDER_TRANSITIONS[current].includes(next);
}

export function assertCanTransitionOrderStatus(current: OrderStatus, next: OrderStatus): void {
  if (!canTransitionOrderStatus(current, next)) {
    throw new InvalidOrderTransitionError(current, next);
  }
}
