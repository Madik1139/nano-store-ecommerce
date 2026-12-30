---
name: clean-architecture-testing
description: Implement Clean Architecture layers (domain, services, repositories, thin actions/routes, typed DomainError handling) and unit tests for pure business logic in NANO STORE.
---

# Skill: Clean Architecture & Domain Testing

Use this skill across **all phases** when designing modules in `src/lib/domain/`, `src/lib/services/`, `src/lib/repositories/`, `src/actions/`, `src/app/api/`, `src/lib/errors.ts`, and `src/lib/constants.ts`.

## 1. Layer Contracts & Dependency Direction
Strictly enforce one-way imports:
`src/components/` & `src/app/**/page.tsx` -> `src/actions/` & `src/app/api/` -> `src/lib/services/` & `src/lib/domain/` -> `src/lib/repositories/` & `src/lib/adapters/`

### `src/lib/domain/` (Pure, Zero-Framework Business Rules)
- **Zero imports** of `react`, `next/*`, `@prisma/client`, or network/storage SDKs.
- Put every deterministic business formula & invariant here:
  - `pricing.ts`: `calculateDiscountPercent(basePrice, compareAtPrice)`, `resolveVariantPrice(basePrice, priceOverride)`, `calculateOrderTotals({ items, shippingCost, uniqueCode })`.
  - `shipping.ts`: `calculateTotalWeightGram(items)` (minimum 100g/250g floor), `buildShippingCacheKey(origin, dest, weight, couriers)`.
  - `order-state.ts`: `ALLOWED_ORDER_TRANSITIONS` map and `assertCanTransitionOrderStatus(current, next)`.
  - `phone.ts`: `normalizeIndonesianPhone(raw)` for `/lacak` and WhatsApp deep links.
  - `unique-code.ts`: `pickAvailableUniqueCode(usedCodes)` (`101..499` range).

### `src/lib/services/` (Use Cases / Orchestration)
- Coordinates `src/lib/domain/` + `src/lib/repositories/` + `src/lib/adapters/` + `src/lib/orders/expire.ts`.
- Examples: `product-service.ts`, `checkout-service.ts`, `order-service.ts`, `inventory-service.ts`, `admin-order-service.ts`.
- Returns clean domain DTOs (never raw vendor payloads or password hashes).

### `src/lib/repositories/` (Prisma Data Access)
- Owns all `prisma.*` queries and transaction helpers.
- Selects only required fields (explicit `select` / `include`) and maps to typed DTOs.

### `src/actions/` & `src/app/api/` (Thin Entrypoints)
Every Server Action / Route Handler follows the same 5-step template:
1. Verify auth/role (`requireAdmin()` / `getCurrentSession()`).
2. Parse & validate input using shared Zod schema (`src/lib/validations/`).
3. Call exactly one Service method in `src/lib/services/`.
4. Revalidate affected Next.js paths/tags (`revalidatePath`).
5. Return `{ ok: true, data }` or map caught errors via `toActionError(err)` / `toHttpErrorResponse(err)`.

## 2. Typed Domain Errors (`src/lib/errors.ts`)
Define a clean hierarchy so boundaries never leak Prisma internals:
- `DomainError` (base: `code`, `statusCode`, `userMessage` in Indonesian)
- `ValidationError` (`400`)
- `UnauthorizedError` (`401`)
- `ForbiddenError` (`403`)
- `NotFoundError` (`404`)
- `InsufficientStockError` (`409`)
- `OrderExpiredError` (`409`)
- `InvalidOrderTransitionError` (`409`)
- `ExternalProviderError` (`502`)

Always map unknown/unexpected errors to a safe generic Indonesian message (`"Terjadi kesalahan sistem. Silakan coba beberapa saat lagi."`) and log details server-side.

## 3. Mandatory Unit Testing (Every Feature, Component, Hook & Domain Change)
- **Test Stack (Configured in Phase 1):** `vitest` + `@testing-library/react` + `@testing-library/jest-dom` + `jsdom` (with `"test": "vitest run"` in `package.json`).
- **Hard Rule:** Whenever adding or modifying **any** feature, UI component, custom hook, domain helper, service, or utility:
  1. Add or update unit tests covering happy path, edge cases, and error/empty states.
  2. Run `npm test` (`vitest run`) and confirm **100% of tests pass** before finishing — zero skipped or failing tests.
- **Test Organization & Scope:**
  - **Pure Domain (`src/lib/domain/__tests__/*.test.ts`):** Order subtotal, discount %, weight aggregation, unique code selection, `formatIDR`, Indonesian phone normalization, shipping cache keys, and order status state-machine transitions (asserting illegal transitions like `EXPIRED -> PAID` throw `InvalidOrderTransitionError`).
  - **Services (`src/lib/services/__tests__/*.test.ts`):** Mock repositories/adapters to verify orchestration, `InsufficientStockError` handling, lazy expiry invocation, and idempotent stock restoration without real DB/network I/O.
  - **Hooks & Stores (`src/hooks/__tests__/*.test.ts`, `src/store/__tests__/*.test.ts`):** Cart store add/update/remove/quantity clamping, filter state, countdown timer expiry behavior.
  - **Interactive UI Components (`src/components/**/__tests__/*.test.tsx`):** Verify rendering, `tabular-nums` price display, color/size variant selection, out-of-stock disabled state, checkout no-cancel checkbox gate, and accessibility labels.
