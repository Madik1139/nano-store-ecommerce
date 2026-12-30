---
description: Run a comprehensive read-only security, concurrency, Clean Architecture, Vercel Hobby compatibility, VPS portability, SEO, and mobile UX audit before deploying NANO STORE.
---

# Workflow: Pre-Deploy Read-Only Audit

1. **Load Audit Skill & Lessons:**
   - Read `.agents/skills/read-only-audit/SKILL.md` and `.agents/LESSONS.md`.
   - If `graphify-out/GRAPH_REPORT.md` exists, check `God Nodes`, `Import Cycles`, and `Knowledge Gaps` to spot architectural smells early.

2. **Read-Only Codebase Inspection:**
   - Inspect `prisma/schema.prisma`, `vercel.json`, `next.config.*`, `src/actions/**`, `src/app/api/**`, `src/lib/auth.ts`, `src/lib/domain/**`, `src/lib/services/**`, `src/lib/repositories/**`, `src/lib/adapters/**`, `src/lib/storage/**`, `src/lib/orders/expire.ts`, `src/app/admin/**`, and storefront checkout/PDP components.
   - Do **not** modify any source code during this pass.

3. **Write `AUDIT_REPORT.md`:**
   - Document every finding with severity (`Critical`, `High`, `Medium`, `Low`), exact file path, line range, reproduction scenario, and recommended fix.
   - Verify every guardrail in `.agents/LESSONS.md` has zero regressions.
   - Include a **Deployment Readiness Checklist** covering:
     - Vercel Hobby + Neon env variables (`DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `CRON_SECRET`, Cloudinary/R2, RajaOngkir).
     - `vercel.json` 1x/day fallback cron + `cron-job.org` 15-minute setup instructions.
     - Exact RajaOngkir origin subdistrict ID (Tambun / Bekasi Utara) & Admin password strength.
     - Midtrans mode check (`SANDBOX` vs `PRODUCTION`) & future VPS migration readiness.

4. **Await Approval:**
   - Present the executive summary of `AUDIT_REPORT.md` to the user and ask which severity items should be fixed first.
