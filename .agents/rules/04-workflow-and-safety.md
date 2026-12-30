---
trigger: always_on
description: Phased execution discipline, verification gates, and safe auditing rules for Antigravity IDE.
---

# Rule 04: Workflow, Pacing & Safety

1. **Mandatory Context Reading Order:**
   - Before writing or modifying any code in NANO STORE (Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Prisma, PostgreSQL, Auth.js v5, Zustand), always consult these authoritative documents in order:
     1. `docs/DESIGN_SYSTEM.md` — Visual identity (Sky Blue + Blossom Pink), fonts (`Plus Jakarta Sans` + `Inter` with `tabular-nums`), 3:4 photography, and mobile-first rules.
     2. `docs/PRD.md` — Locked MVP scope, storefront flows, Admin CMS requirements, and order status lifecycle.
     3. `docs/ARCHITECTURE_&_SCHEMA.md` — Clean Architecture layers, Prisma models, `PaymentAdapter`, `ShippingAdapter`, DB caching, lazy expiry + cron strategy, Vercel Hobby constraints, and VPS portability rules.
     4. `docs/IMPLEMENTATION_PLAN.md` — 4-phase execution plan. Work **one phase at a time**.
   - Also consult `.agents/skills/` before building UI components, Prisma schema/transactions, payment/shipping adapters, auth/storage security, domain/service architecture, or running audits, and follow `.agents/workflows/` (`phase-kickoff.md`, `add-feature-safely.md`, `debug-and-record-lesson.md`, `pre-deploy-audit.md`).

2. **Strict Phased Execution (No Scope Creep):**
   - Follow `docs/IMPLEMENTATION_PLAN.md` one phase at a time.
   - Implement only what is specified for the active phase; do NOT jump ahead to database setup during Phase 1 or Admin CMS during Phase 2 unless explicitly instructed by the user.

3. **Mandatory Testing & Verification Before Reporting Done:**
   - Whenever adding or modifying **any** feature, UI component, custom hook, domain helper, service, or API/action handler:
     - Write or update corresponding unit tests (pure logic in `src/lib/domain/__tests__/`, services/hooks/components via Vitest + Testing Library).
     - Run the full unit test suite (`npm test` / `npx vitest run`) and confirm **100% of tests pass** (zero skipped or failing tests).
   - Run full static & build verification:
     - `npx tsc --noEmit`
     - `npm run lint` (if configured)
     - `npm test`
     - `npm run build`
   - Never claim a task, component, or phase passed without actually executing tests and build checks and confirming all pass. Fix every failure before handing back control.

4. **Read-Only Audits First:**
   - When asked to audit or investigate bugs, inspect code in read-only mode first and write findings to `AUDIT_REPORT.md` categorized by severity (`Critical`, `High`, `Medium`, `Low`) before applying edits.

5. **Clean, Reversible Changes:**
   - Keep commits/changes focused. Do not delete or overwrite `/docs` blueprint files unless the user explicitly approves a spec change.
