---
trigger: always_on
description: Enforce Clean Architecture (strict separation of business logic and UI) and Clean Code practices across NANO STORE.
---

# Rule 05: Clean Architecture & Clean Code

## 1. Strict Separation of Business Logic & UI (Clean Architecture)

Enforce a unidirectional layered architecture across `src/`:

`UI / Components` -> `Entrypoints (Actions / Route Handlers / Server Pages)` -> `Domain & Services` -> `Repositories & External Adapters`

1. **Presentation / UI Layer (`src/components/**`, `src/app/**/page.tsx`, `src/app/**/layout.tsx`, `src/store/**`, `src/hooks/**`):**
   - Strictly responsible for rendering, layout, visual feedback, form bindings, and user interaction.
   - **NEVER** put direct `prisma.*` queries inside React components or `page.tsx`. Server Components must call dedicated query/service functions in `src/lib/services/`.
   - **NEVER** embed core business rules (price/discount formulas, weight aggregation, order total calculation, stock deduction rules, order status transitions) directly inside JSX or UI event handlers.
   - **NEVER** import payment, shipping, storage, or notification SDKs in UI files.
   - Extract non-trivial client state/effects into focused custom hooks under `src/hooks/` to keep UI components declarative.

2. **Delivery / Entrypoint Layer (`src/app/api/**/route.ts`, `src/actions/**`):**
   - Keep Route Handlers and Server Actions **thin** (Controller pattern).
   - Limit responsibilities to: (1) authentication & role verification, (2) input parsing & Zod validation (`src/lib/validations/`), (3) calling a Service in `src/lib/services/`, (4) Next.js cache revalidation (`revalidatePath` / `revalidateTag`), and (5) mapping results or `DomainError`s to clean HTTP/action responses.

3. **Business Logic / Application Layer (`src/lib/services/**`, `src/lib/domain/**`, `src/lib/orders/**`):**
   - **`src/lib/domain/` (Pure Domain Logic):** Pure, framework-agnostic functions for pricing, discount percentage, shipping weight, unique code rules, and order status state-machine validation. Must have zero dependencies on React, Next.js, or Prisma so every rule is trivially unit-testable.
   - **`src/lib/services/` (Use Cases):** Orchestrates business workflows (`product-service.ts`, `order-service.ts`, `checkout-service.ts`, `inventory-service.ts`, `admin-order-service.ts`) combining domain rules, atomic transactions, lazy expiry, repositories, and adapters.
   - Must **NEVER** import from `src/components/`, `src/store/`, `react`, or client-only modules.

4. **Data Access & Infrastructure Layer (`src/lib/repositories/**`, `src/lib/adapters/**`, `src/lib/storage/**`, `src/lib/notifications/**`):**
   - Encapsulate Prisma queries in repositories (`src/lib/repositories/`) and third-party integrations behind TypeScript interfaces (`PaymentProvider`, `ShippingProvider`, `StorageProvider`).
   - Return clean domain DTOs/types; never leak raw third-party API payloads or unmapped database internals directly into UI components.

## 2. Clean Code Standards

1. **Check-Before-Create (Reuse Existing Components & Modules First):**
   - Before creating any new UI component (`src/components/ui/`, `src/components/storefront/`, `src/components/admin/`), custom hook (`src/hooks/`), helper (`src/lib/`), or domain/service module, **always inspect the existing codebase first** to verify whether an equivalent or composable one already exists.
   - **If it already exists:** reuse it directly (or extend it cleanly with backward-compatible props/variants) instead of duplicating markup or logic.
   - **If it does not exist** (or reusing an existing component would break Single Responsibility): create a new, well-scoped component/module in the appropriate folder.

2. **Single Responsibility Principle (SRP):**
   - Keep every function, hook, service, and component focused on one cohesive responsibility.
   - Refactor bloated components (roughly > 200 lines) or multi-step functions into smaller, well-named sub-components or helper functions.

3. **Readable Control Flow:**
   - Prefer early returns (guard clauses) over deep `if/else` nesting.
   - Avoid nested ternary expressions in JSX; extract descriptive helper variables or small sub-components.

4. **Typed Domain Errors & Boundary Handling:**
   - Define structured error classes in `src/lib/errors.ts` (e.g., `DomainError`, `ValidationError`, `InsufficientStockError`, `OrderExpiredError`, `InvalidOrderTransitionError`, `UnauthorizedError`, `NotFoundError`).
   - Never silently swallow errors (`catch {}`) and never expose raw Prisma errors or stack traces to end users.

5. **No Magic Numbers or Strings:**
   - Centralize status enums, expiry defaults, upload limits, pagination sizes, and policy text keys in typed constants (`src/lib/constants.ts`) or Prisma enums.

6. **Intention-Revealing Naming & Explicit Types:**
   - Use clear domain verbs/nouns (`calculateOrderTotals`, `assertCanTransitionOrderStatus`, `reserveVariantStock`).
   - Keep component props and function signatures concise and strictly typed (avoid boolean flag explosions; use discriminated unions where appropriate).

7. **Pragmatic DRY (No Over-Engineering):**
   - Share common validation schemas (`src/lib/validations/`), formatters (`src/lib/format.ts`), and UI primitives (`src/components/ui/`).
   - Avoid speculative abstractions or unnecessary indirection that adds boilerplate without improving clarity or testability.

8. **Testability & Mandatory Unit Test Coverage:**
   - Design every domain function, service, custom hook, and interactive UI component so it can be unit-tested in isolation without real network or database calls.
   - After adding or modifying any feature or component, add/update unit tests and run `npm test` to verify 100% pass rate before concluding the task.
