import { beforeEach, describe, expect, it } from "vitest";
import { STORE_DEFAULTS } from "@/lib/constants";
import {
  getEffectiveRecentOrderStatus,
  isActionableRecentOrder,
  resolveRecentOrderStatus,
  selectActionableRecentOrders,
  selectActivePendingOrder,
  useRecentOrdersStore,
  type RecentOrderEntry,
} from "@/store/recent-orders-store";

const NOW_MS = Date.parse("2026-12-30T12:00:00.000Z");

function makeEntry(overrides: Partial<RecentOrderEntry> = {}): RecentOrderEntry {
  return {
    orderNumber: "NS-20261230-001",
    totalAmount: 157234,
    status: "PENDING_PAYMENT",
    expiresAt: "2026-12-30T18:00:00.000Z",
    createdAt: "2026-12-30T12:00:00.000Z",
    ...overrides,
  };
}

describe("recentOrdersStore", () => {
  beforeEach(() => {
    localStorage.clear();
    useRecentOrdersStore.getState().clearRecentOrders();
  });

  it("normalizes orderNumber, deduplicates to the front, and caps list at 5 entries", () => {
    const store = useRecentOrdersStore.getState();
    for (let i = 1; i <= 6; i += 1) {
      store.addRecentOrder(
        makeEntry({
          orderNumber: `ns-20261230-00${i}`,
          totalAmount: 100000 + i,
        })
      );
    }

    let orders = useRecentOrdersStore.getState().orders;
    expect(orders).toHaveLength(STORE_DEFAULTS.MAX_RECENT_ORDERS);
    expect(orders[0]?.orderNumber).toBe("NS-20261230-006");
    expect(orders.some((item) => item.orderNumber === "NS-20261230-001")).toBe(
      false
    );

    // Re-adding an existing order moves it to the top without duplicating
    store.addRecentOrder(
      makeEntry({
        orderNumber: " ns-20261230-003 ",
        totalAmount: 250123.6,
      })
    );
    orders = useRecentOrdersStore.getState().orders;
    expect(orders).toHaveLength(5);
    expect(orders[0]?.orderNumber).toBe("NS-20261230-003");
    expect(orders[0]?.totalAmount).toBe(250124);
  });

  it("stores only non-sensitive metadata fields and ignores empty order numbers", () => {
    const store = useRecentOrdersStore.getState();
    store.addRecentOrder(makeEntry({ orderNumber: "   " }));
    expect(useRecentOrdersStore.getState().orders).toHaveLength(0);

    const payloadWithExtraFields = {
      ...makeEntry(),
      customerPhone: "081234567890",
      customerEmail: "secret@example.com",
      shippingAddress: "Jl. Rahasia No. 1",
    } as RecentOrderEntry;

    store.addRecentOrder(payloadWithExtraFields);
    const saved = useRecentOrdersStore.getState().orders[0];
    expect(saved).toEqual({
      orderNumber: "NS-20261230-001",
      totalAmount: 157234,
      status: "PENDING_PAYMENT",
      expiresAt: "2026-12-30T18:00:00.000Z",
      createdAt: "2026-12-30T12:00:00.000Z",
    });
    expect(Object.keys(saved ?? {})).toEqual([
      "orderNumber",
      "totalAmount",
      "status",
      "expiresAt",
      "createdAt",
    ]);
  });

  it("updates existing order status safely without inserting unknown orders", () => {
    const store = useRecentOrdersStore.getState();
    store.updateRecentOrderStatus("NS-20261230-999", "PROCESSING");
    expect(useRecentOrdersStore.getState().orders).toHaveLength(0);

    store.addRecentOrder(makeEntry());
    store.updateRecentOrderStatus("ns-20261230-001", "WAITING_VERIFICATION", {
      totalAmount: 158000,
    });
    expect(useRecentOrdersStore.getState().orders[0]?.status).toBe(
      "WAITING_VERIFICATION"
    );
    expect(useRecentOrdersStore.getState().orders[0]?.totalAmount).toBe(158000);

    store.removeRecentOrder("ns-20261230-001");
    expect(useRecentOrdersStore.getState().orders).toHaveLength(0);
  });

  it("evaluates actionable and effective statuses accurately against expiry time", () => {
    const activePending = makeEntry({
      orderNumber: "NS-ACTIVE",
      status: "PENDING_PAYMENT",
      expiresAt: "2026-12-30T12:00:01.000Z",
    });
    const pastPending = makeEntry({
      orderNumber: "NS-PAST",
      status: "PENDING_PAYMENT",
      expiresAt: "2026-12-30T12:00:00.000Z",
    });
    const invalidDatePending = makeEntry({
      orderNumber: "NS-INVALID",
      status: "PENDING_PAYMENT",
      expiresAt: "not-a-date",
    });
    const waitingVerification = makeEntry({
      orderNumber: "NS-VERIFY",
      status: "WAITING_VERIFICATION",
      expiresAt: "2026-12-29T00:00:00.000Z",
    });
    const shipped = makeEntry({
      orderNumber: "NS-SHIPPED",
      status: "SHIPPED",
    });

    expect(isActionableRecentOrder(activePending, NOW_MS)).toBe(true);
    expect(isActionableRecentOrder(pastPending, NOW_MS)).toBe(false);
    expect(isActionableRecentOrder(invalidDatePending, NOW_MS)).toBe(false);
    expect(isActionableRecentOrder(waitingVerification, NOW_MS)).toBe(true);
    expect(isActionableRecentOrder(shipped, NOW_MS)).toBe(false);

    expect(getEffectiveRecentOrderStatus(pastPending, NOW_MS)).toBe("EXPIRED");
    expect(getEffectiveRecentOrderStatus(waitingVerification, NOW_MS)).toBe(
      "WAITING_VERIFICATION"
    );

    const list = [waitingVerification, pastPending, activePending, shipped];
    expect(
      selectActionableRecentOrders(list, NOW_MS).map((item) => item.orderNumber)
    ).toEqual(["NS-VERIFY", "NS-ACTIVE"]);

    // Prioritizes unexpired PENDING_PAYMENT over WAITING_VERIFICATION
    expect(selectActivePendingOrder(list, NOW_MS)?.orderNumber).toBe(
      "NS-ACTIVE"
    );
    expect(
      selectActivePendingOrder([waitingVerification, shipped], NOW_MS)
        ?.orderNumber
    ).toBe("NS-VERIFY");
    expect(selectActivePendingOrder([pastPending, shipped], NOW_MS)).toBeNull();
  });

  it("falls back to PENDING_PAYMENT for unknown status values", () => {
    expect(resolveRecentOrderStatus("PROCESSING")).toBe("PROCESSING");
    expect(resolveRecentOrderStatus("UNKNOWN_STATE")).toBe("PENDING_PAYMENT");
  });
});
