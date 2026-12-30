---
trigger: always_on
description: Core Next.js App Router, TypeScript, validation, security, and anti-vendor-lock-in engineering standards for NANO STORE.
---

# Rule 01: Core Engineering Standards

1. **TypeScript Strictness:**
   - Never use `any`; use explicit types, Prisma generated types, or `unknown` with Zod narrowing.
   - Share Zod validation schemas between client forms and server handlers in `src/lib/validations/`.

2. **Next.js App Router Discipline:**
   - Default to **Server Components** for data fetching (Homepage, Catalog, Product Detail, Admin lists).
   - Use `'use client'` strictly on leaf interactive components (CartDrawer, VariantSelector, FilterBottomSheet, CheckoutForm, Modals).
   - Never import Prisma, server secrets, or Node crypto modules into Client Components.

3. **Zero Vendor Lock-In (Vercel Hobby -> VPS Portability):**
   - Never install or import Vercel-proprietary storage/DB packages (`@vercel/blob`, `@vercel/kv`, `@vercel/postgres`).
   - Never write uploaded files (product images or payment proofs) to the local filesystem (`public/` or `/tmp/` for persistence); always upload to external storage (`Cloudinary` or `Cloudflare R2`) via `src/lib/storage/`.
   - Keep `sharp` installed and support conditional `output: "standalone"` in `next.config.ts` for future VPS Docker/PM2 deployment.
   - Never configure `vercel.json` cron schedules more frequently than once per day (Vercel Hobby limit).

4. **Security & Authorization:**
   - Protect every `/admin` page, Server Action, and Admin API route by verifying `session?.user?.role === "ADMIN"` on the server (never rely solely on UI hiding or client state).
   - Protect `/api/cron/expire-orders` with `Authorization: Bearer ${process.env.CRON_SECRET}` (timing-safe check).
   - Validate all file uploads server-side for allowed MIME types (`image/jpeg`, `image/png`, `image/webp`) and max size (`<= 5MB`).
   - Never hardcode API keys, database URLs, or bank secrets; read strictly from environment variables or `StoreSetting` DB records.

5. **Formatting & Locale:**
   - Format currency via a centralized `formatIDR(amount)` helper (`Rp 145.000`).
   - Store all monetary amounts in integer Rupiah (`Int`, never `Float`).
   - Use Indonesian (`id-ID`) for all user-facing UI labels, validation errors, and empty states; keep natural e-commerce terms (*Cart, Checkout, Size Chart, Track Order, New Arrival, Best Seller*) untranslated where specified in `docs/PRD.md`.
