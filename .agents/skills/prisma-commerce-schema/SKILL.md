---
name: prisma-commerce-schema
description: Design and implement Prisma models, seed scripts, Quick Stock Edit mutations, Lazy Expiry Check, and atomic stock reservation/restoration transactions for NANO STORE (Neon & VPS portable).
---

# Skill: Prisma Commerce Schema & Atomic Transactions

Use this skill whenever creating/editing `prisma/schema.prisma`, `prisma/seed.ts`, `src/lib/orders/expire.ts`, or database mutations involving products, variants, orders, and stock.

## Schema & Portability Rules
1. Follow every model and relation defined in `docs/ARCHITECTURE_&_SCHEMA.md`.
2. Configure `datasource db` with `url = env("DATABASE_URL")` and `directUrl = env("DIRECT_URL")` so it works seamlessly with **Neon pooled connections on Vercel** and with **Local / Self-Hosted VPS PostgreSQL** (where both env vars simply share the same connection string).
3. Use `Int` for all Rupiah values (`basePrice`, `compareAtPrice`, `priceOverride`, `subtotal`, `shippingCost`, `uniqueCode`, `totalAmount`) and weights (`weightGram`, default `250`).
4. Add strategic indexes:
   - `Product`: `@@index([audience, isActive, categoryId])`, `@@index([isNewArrival, isFeatured])`
   - `ProductVariant`: `@@index([productId, isActive])`
   - `Order`: `@@index([status, expiresAt])`, `@@index([orderNumber, customerPhone])`
   - `ShippingCache` & `AreaSearchCache`: `@@index([expiresAt])`

## Clean Architecture Boundary (Mandatory)
- Encapsulate all `prisma.*` queries inside `src/lib/repositories/` (never inside React components, `page.tsx`, or `src/lib/domain/`).
- Orchestrate multi-step workflows (lazy expiry + atomic stock deduction + pricing + payment creation) inside `src/lib/services/` (e.g., `src/lib/services/checkout-service.ts`, `src/lib/services/inventory-service.ts`).
- Throw typed domain errors from `src/lib/errors.ts` (e.g., `InsufficientStockError`, `OrderExpiredError`, `NotFoundError`) instead of raw `new Error("...")` strings.

## Atomic Order Creation Pattern (Mandatory)
```ts
import { InsufficientStockError } from "@/lib/errors";

// 0. Run lazy expiry first so recently expired reservations release stock immediately
await expireStaleOrders({ variantIds: validatedItems.map((i) => i.variantId) });

const order = await prisma.$transaction(async (tx) => {
  // 1. Validate & deduct stock atomically for every cart item
  for (const item of validatedItems) {
    const updated = await tx.productVariant.updateMany({
      where: {
        id: item.variantId,
        isActive: true,
        stock: { gte: item.quantity },
      },
      data: {
        stock: { decrement: item.quantity },
      },
    });
    if (updated.count !== 1) {
      throw new InsufficientStockError(item.variantId, item.quantity);
    }
  }

  // 2. Compute authoritative subtotal, uniqueCode (if manual), and totalAmount via src/lib/domain/pricing.ts
  // 3. Create Order + OrderItems (with snapshots) + initial Payment record
});
```

## Idempotent Stock Restoration & Lazy Expiry (`src/lib/orders/expire.ts`)
Used by Lazy Expiry Check (PDP, Checkout, Order Page, Admin Orders), `/api/cron/expire-orders` (`cron-job.org` / Vercel daily fallback / VPS `crontab`), and Admin Cancel:
```ts
export async function restoreOrderStockAtomic(
  orderId: string,
  targetStatus: "EXPIRED" | "CANCELLED"
): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    const locked = await tx.order.updateMany({
      where: {
        id: orderId,
        status: { in: ["PENDING_PAYMENT", "WAITING_VERIFICATION"] },
        stockRestoredAt: null,
      },
      data: {
        status: targetStatus,
        stockRestoredAt: new Date(),
      },
    });

    if (locked.count !== 1) return false; // Already paid, shipped, or restored

    await tx.payment.updateMany({
      where: { orderId, status: { not: "PAID" } },
      data: { status: "EXPIRED" },
    });

    const items = await tx.orderItem.findMany({ where: { orderId } });
    for (const item of items) {
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: { stock: { increment: item.quantity } },
      });
    }
    return true;
  });
}
```

## Seed Data (`prisma/seed.ts`)
- Must be idempotent (`upsert`).
- Seed: 1 Admin user from env (`SEED_ADMIN_EMAIL`), default `StoreSetting` (`NANO STORE`, `shopee.co.id/storenano`, `paymentExpiryHours: 6`, `manualTransferEnabled: true`, `midtransEnabled: false`, `uniqueCodeEnabled: true`), 4 kids categories (`Dress`, `Atasan`, `Setelan`, `Rok & Celana`), 2 `SizeChartTemplate` presets (5–12 Thn), 2 sample bank accounts, 1 hero banner, and 6–8 realistic kids' clothing products with multiple colors/sizes.
