"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  ORDER_STATUSES,
  STORE_DEFAULTS,
  type OrderStatus,
} from "@/lib/constants";

/**
 * Non-sensitive metadata stored in localStorage so guest shoppers can return
 * to their payment/order page in 1 click without keeping PII on the device.
 */
export interface RecentOrderEntry {
  orderNumber: string;
  totalAmount: number;
  status: OrderStatus;
  expiresAt: string;
  createdAt: string;
}

export type RecentOrderStatusPatch = Partial<
  Pick<RecentOrderEntry, "totalAmount" | "expiresAt">
>;

interface RecentOrdersState {
  orders: RecentOrderEntry[];
  addRecentOrder: (entry: RecentOrderEntry) => void;
  updateRecentOrderStatus: (
    orderNumber: string,
    status: OrderStatus,
    patch?: RecentOrderStatusPatch
  ) => void;
  removeRecentOrder: (orderNumber: string) => void;
  clearRecentOrders: () => void;
}

const VALID_ORDER_STATUSES = new Set<string>(Object.values(ORDER_STATUSES));

function normalizeOrderNumber(raw: string): string {
  return raw.trim().toUpperCase();
}

function normalizeTotalAmount(raw: number): number {
  if (!Number.isFinite(raw)) {
    return 0;
  }
  return Math.max(0, Math.round(raw));
}

export function resolveRecentOrderStatus(value: string): OrderStatus {
  if (VALID_ORDER_STATUSES.has(value)) {
    return value as OrderStatus;
  }
  return ORDER_STATUSES.PENDING_PAYMENT;
}

function sanitizeRecentOrderEntry(
  input: RecentOrderEntry
): RecentOrderEntry | null {
  const orderNumber = normalizeOrderNumber(input.orderNumber);
  if (!orderNumber) {
    return null;
  }

  return {
    orderNumber,
    totalAmount: normalizeTotalAmount(input.totalAmount),
    status: resolveRecentOrderStatus(input.status),
    expiresAt: input.expiresAt,
    createdAt: input.createdAt,
  };
}

export const useRecentOrdersStore = create<RecentOrdersState>()(
  persist(
    (set, get) => ({
      orders: [],

      addRecentOrder: (entry) => {
        const sanitized = sanitizeRecentOrderEntry(entry);
        if (!sanitized) {
          return;
        }

        const deduped = get().orders.filter(
          (item) => item.orderNumber !== sanitized.orderNumber
        );
        set({
          orders: [sanitized, ...deduped].slice(
            0,
            STORE_DEFAULTS.MAX_RECENT_ORDERS
          ),
        });
      },

      updateRecentOrderStatus: (orderNumber, status, patch) => {
        const normalizedCode = normalizeOrderNumber(orderNumber);
        if (!normalizedCode) {
          return;
        }

        const currentOrders = get().orders;
        const targetIndex = currentOrders.findIndex(
          (item) => item.orderNumber === normalizedCode
        );
        if (targetIndex === -1) {
          return;
        }

        const existing = currentOrders[targetIndex];
        if (!existing) {
          return;
        }

        const nextStatus = resolveRecentOrderStatus(status);
        const nextTotalAmount =
          patch?.totalAmount !== undefined
            ? normalizeTotalAmount(patch.totalAmount)
            : existing.totalAmount;
        const nextExpiresAt =
          patch?.expiresAt !== undefined ? patch.expiresAt : existing.expiresAt;

        if (
          existing.status === nextStatus &&
          existing.totalAmount === nextTotalAmount &&
          existing.expiresAt === nextExpiresAt
        ) {
          return;
        }

        const updated: RecentOrderEntry = {
          orderNumber: existing.orderNumber,
          totalAmount: nextTotalAmount,
          status: nextStatus,
          expiresAt: nextExpiresAt,
          createdAt: existing.createdAt,
        };

        const nextOrders = [...currentOrders];
        nextOrders[targetIndex] = updated;
        set({ orders: nextOrders });
      },

      removeRecentOrder: (orderNumber) => {
        const normalizedCode = normalizeOrderNumber(orderNumber);
        if (!normalizedCode) {
          return;
        }

        const currentOrders = get().orders;
        const nextOrders = currentOrders.filter(
          (item) => item.orderNumber !== normalizedCode
        );
        if (nextOrders.length === currentOrders.length) {
          return;
        }
        set({ orders: nextOrders });
      },

      clearRecentOrders: () => {
        set({ orders: [] });
      },
    }),
    {
      name: STORE_DEFAULTS.RECENT_ORDERS_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ orders: state.orders }),
    }
  )
);

export function isActionableRecentOrder(
  order: RecentOrderEntry,
  nowMs: number = Date.now()
): boolean {
  if (order.status === ORDER_STATUSES.WAITING_VERIFICATION) {
    return true;
  }

  if (order.status === ORDER_STATUSES.PENDING_PAYMENT) {
    const expiresAtMs = Date.parse(order.expiresAt);
    return Number.isFinite(expiresAtMs) && expiresAtMs > nowMs;
  }

  return false;
}

export function getEffectiveRecentOrderStatus(
  order: RecentOrderEntry,
  nowMs: number = Date.now()
): OrderStatus {
  if (order.status === ORDER_STATUSES.PENDING_PAYMENT) {
    const expiresAtMs = Date.parse(order.expiresAt);
    if (!Number.isFinite(expiresAtMs) || expiresAtMs <= nowMs) {
      return ORDER_STATUSES.EXPIRED;
    }
  }
  return order.status;
}

export function selectActionableRecentOrders(
  orders: ReadonlyArray<RecentOrderEntry>,
  nowMs: number = Date.now()
): RecentOrderEntry[] {
  return orders.filter((order) => isActionableRecentOrder(order, nowMs));
}

export function selectActivePendingOrder(
  orders: ReadonlyArray<RecentOrderEntry>,
  nowMs: number = Date.now()
): RecentOrderEntry | null {
  const actionable = selectActionableRecentOrders(orders, nowMs);
  if (actionable.length === 0) {
    return null;
  }

  return (
    actionable.find((order) => order.status === ORDER_STATUSES.PENDING_PAYMENT) ??
    actionable[0] ??
    null
  );
}
