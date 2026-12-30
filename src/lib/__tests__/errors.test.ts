import { describe, expect, it } from "vitest";
import {
  DomainError,
  ExternalProviderError,
  ForbiddenError,
  GENERIC_SYSTEM_ERROR_MESSAGE,
  InsufficientStockError,
  InvalidOrderTransitionError,
  NotFoundError,
  OrderExpiredError,
  toSafeErrorMessage,
  UnauthorizedError,
  ValidationError,
} from "@/lib/errors";

describe("DomainError hierarchy", () => {
  it("sets expected HTTP status codes and codes", () => {
    expect(new ValidationError().statusCode).toBe(400);
    expect(new UnauthorizedError().statusCode).toBe(401);
    expect(new ForbiddenError().statusCode).toBe(403);
    expect(new NotFoundError().statusCode).toBe(404);
    expect(new InsufficientStockError().statusCode).toBe(409);
    expect(new OrderExpiredError().statusCode).toBe(409);
    expect(new ExternalProviderError().statusCode).toBe(502);

    const transitionError = new InvalidOrderTransitionError("EXPIRED", "PROCESSING");
    expect(transitionError).toBeInstanceOf(DomainError);
    expect(transitionError.code).toBe("INVALID_ORDER_TRANSITION");
    expect(transitionError.statusCode).toBe(409);
  });

  it("maps DomainError to Indonesian userMessage and hides unknown errors", () => {
    const err = new InsufficientStockError("Stok ukuran M tersisa 1 pcs.");
    expect(toSafeErrorMessage(err)).toBe("Stok ukuran M tersisa 1 pcs.");
    expect(toSafeErrorMessage(new Error("Prisma P2002 raw DB detail"))).toBe(
      GENERIC_SYSTEM_ERROR_MESSAGE
    );
    expect(toSafeErrorMessage("unexpected string")).toBe(GENERIC_SYSTEM_ERROR_MESSAGE);
  });
});
