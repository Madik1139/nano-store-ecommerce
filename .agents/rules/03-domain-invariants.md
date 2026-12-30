---
trigger: always_on
description: Non-negotiable business logic and concurrency invariants for NANO STORE inventory, checkout, lazy expiry, payments, and shipping.
---

# Rule 03: Domain & Business Logic Invariants

1. **Audience Future-Proofing (Kids -> Adult):**
   - All products and categories carry an `audience` enum (`KIDS_GIRL` | `WOMEN_ADULT`).
   - If zero active `WOMEN_ADULT` products exist, hide the storefront audience switcher tabs automatically so the shop stays focused on girls' fashion (ages 5–12).
   - `ageLabel` on `ProductVariant` MUST remain nullable so adult sizes (`S/M/L/XL`) work seamlessly without schema changes.

2. **Server-Authoritative Pricing & Atomic Inventory:**
   - Never trust cart item prices, weights, or shipping rates sent from the browser. Always re-query `ProductVariant` prices/weights and server shipping rates inside `createOrder`.
   - Stock deduction MUST happen inside `prisma.$transaction` using conditional `updateMany` (`where: { id, stock: { gte: qty } }`) to prevent overselling under concurrent checkouts.
   - Stock restoration on `EXPIRED` or `CANCELLED` orders MUST be guarded by `stockRestoredAt === null` inside a transaction to prevent double-restoration.

3. **Lazy Expiry Check + Scheduled Fallback (Vercel Hobby Compatible):**
   - Because Vercel Hobby restricts built-in cron to 1x/day, NEVER rely solely on Vercel Cron to free unpaid stock.
   - Always invoke `expireStaleOrders()` lazily before reading live variant stock on Product Detail, before validating stock in `createOrder`, when rendering `/pesanan/[code]`, and when loading `/admin/pesanan`.
   - Keep `GET /api/cron/expire-orders` lightweight, idempotent, and compatible with external `cron-job.org` (every 15 min) and future VPS Linux `crontab`.

4. **Store Policy Enforcement:**
   - Checkout MUST display a clear review notice & required checkbox reflecting NANO STORE's policy (*"Harap dicek kembali sebelum Order karena tidak bisa CANCEL jika sudah Order"*).
   - `OrderItem` MUST store snapshots (`productNameSnapshot`, `variantLabelSnapshot`, `priceSnapshot`, `imageUrlSnapshot`) so historical orders remain accurate if products are edited later.

5. **Pluggable Adapters:**
   - Payment logic MUST stay behind `src/lib/adapters/payment/` (`ManualTransferAdapter` active, `MidtransAdapter` ready slot with SHA-512 signature verification).
   - Shipping logic MUST stay behind `src/lib/adapters/shipping/` (`RajaOngkirV2Adapter` with DB caching in `AreaSearchCache` and `ShippingCache`).
   - Never leak provider-specific SDK calls into React components or order orchestration logic.
