---
name: read-only-audit
description: Perform a thorough read-only engineering, security, stock-concurrency, Vercel Hobby compatibility, VPS portability, and mobile UX audit of NANO STORE and output AUDIT_REPORT.md without modifying source files.
---

# Skill: Read-Only Pre-Deploy Audit

Use this skill when running `.agents/workflows/pre-deploy-audit.md` or when the user requests an audit.

## Strict Mode Rule
- **DO NOT edit application source files during the audit pass.**
- Write all findings to `AUDIT_REPORT.md` in the project root, grouped by severity: **Critical**, **High**, **Medium**, **Low**.
- For every finding, include: exact file path, line range, concrete failure scenario, and recommended fix.

## Audit Checklist
1. **Inventory & Order Integrity:**
   - Are prices, weights, and shipping costs recalculated server-side in `createOrder`?
   - Does stock deduction use atomic conditional `updateMany` inside `prisma.$transaction`?
   - Is Lazy Expiry Check wired into PDP, `createOrder`, `/pesanan/[code]`, and `/admin/pesanan`?
   - Is stock restoration on `EXPIRED`/`CANCELLED` idempotent (`stockRestoredAt`) and blocked if payment is already `PAID`?
2. **Auth & Security:**
   - Are all `/admin` pages, Server Actions, and Admin API routes enforcing `role === "ADMIN"`?
   - Does `/lacak` require both `orderNumber` AND `customerPhone` (preventing order enumeration)?
   - Does `/api/webhooks/midtrans` verify SHA-512 signature with `crypto.timingSafeEqual`?
   - Does `/api/cron/expire-orders` verify `Authorization: Bearer ${CRON_SECRET}`?
   - Are upload endpoints validating MIME type (`jpeg/png/webp`) and file size (`<= 5MB`)?
3. **Vercel Hobby Compatibility & VPS Portability:**
   - Does `vercel.json` schedule cron at most 1x/day (will NOT fail Vercel Hobby deploy)?
   - Are there ZERO imports of `@vercel/blob`, `@vercel/kv`, or `@vercel/postgres`?
   - Are all media uploads directed to Cloudinary/R2 (zero writes to local `public/`)?
   - Is `sharp` present in `package.json` and `output: "standalone"` toggle ready in `next.config.ts`?
4. **API Quota & Performance:**
   - Are RajaOngkir area search and rate calculations reading/writing DB cache before calling the external API?
   - Are all product images optimized and locked to `aspect-[3/4]`?
5. **Design System, Mobile-First & Anti-AI-Slop UX:**
   - Do all prices, order codes, countdowns, and size charts use `tabular-nums`?
   - Does mobile checkout include the "no cancel after order" policy box & required checkbox?
   - Are filters in a Bottom Sheet and PDP actions in a Sticky Bottom Bar on mobile (`375px`) with `>= 44px` touch targets and zero horizontal overflow?
   - Is the UI free of AI-slop artifacts (no neon/purple gradients, glassmorphism overload, random emojis in UI controls, filler bento cards, or cluttered overlays)?
6. **Clean Architecture, Reuse & Unit Tests:**
   - Are React components and `page.tsx` free from direct `prisma.*` queries and core business calculations?
   - Are Route Handlers and Server Actions thin controllers delegating to `src/lib/services/` and `src/lib/domain/`?
   - Are `src/lib/domain/` and `src/lib/services/` free of React/UI imports and using typed domain errors (`src/lib/errors.ts`)?
   - Have duplicate UI components been avoided (reusing `src/components/ui/` and shared badges/cards)?
   - Does `npm test` execute cleanly with 100% passing unit tests covering domain logic, services, hooks, and interactive components?
7. **Lessons-Learned & Graphify Regression Check:**
   - Does the codebase have zero regressions against every active guardrail in `.agents/LESSONS.md`?
   - If `graphify-out/GRAPH_REPORT.md` exists, are there zero import cycles or unintended cross-layer edges?
