import { describe, expect, it } from "vitest";
import { InvalidOrderTransitionError } from "@/lib/errors";
import {
  assertCanTransitionOrderStatus,
  canTransitionOrderStatus,
} from "@/lib/domain/order-state";

describe("order status state machine", () => {
  it("allows valid order lifecycle transitions", () => {
    expect(canTransitionOrderStatus("PENDING_PAYMENT", "WAITING_VERIFICATION")).toBe(true);
    expect(canTransitionOrderStatus("PENDING_PAYMENT", "EXPIRED")).toBe(true);
    expect(canTransitionOrderStatus("WAITING_VERIFICATION", "PROCESSING")).toBe(true);
    expect(canTransitionOrderStatus("WAITING_VERIFICATION", "PENDING_PAYMENT")).toBe(true);
    expect(canTransitionOrderStatus("PROCESSING", "SHIPPED")).toBe(true);
    expect(canTransitionOrderStatus("SHIPPED", "COMPLETED")).toBe(true);
  });

  it("throws InvalidOrderTransitionError for illegal terminal transitions", () => {
    expect(() => assertCanTransitionOrderStatus("EXPIRED", "PROCESSING")).toThrow(
      InvalidOrderTransitionError
    );
    expect(() => assertCanTransitionOrderStatus("CANCELLED", "SHIPPED")).toThrow(
      InvalidOrderTransitionError
    );
    expect(() => assertCanTransitionOrderStatus("COMPLETED", "CANCELLED")).toThrow(
      InvalidOrderTransitionError
    );
    expect(() => assertCanTransitionOrderStatus("PENDING_PAYMENT", "SHIPPED")).toThrow(
      InvalidOrderTransitionError
    );
  });
});
