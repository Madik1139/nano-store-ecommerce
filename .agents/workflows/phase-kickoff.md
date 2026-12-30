---
description: Execute a single implementation phase from docs/IMPLEMENTATION_PLAN.md with strict spec compliance, Clean Architecture, lessons-learned checks, Graphify navigation, and build verification.
---

# Workflow: Phase Kickoff

1. **Read Guardrails, Lessons & Graph First:**
   - Read `.agents/LESSONS.md` to review active guardrails and avoid repeating past mistakes.
   - If `graphify-out/graph.json` exists, consult `graphify-out/GRAPH_REPORT.md` or run `graphify query` to map existing components, services, and dependencies before scanning files manually.
   - Read `docs/IMPLEMENTATION_PLAN.md` and the relevant sections of `docs/DESIGN_SYSTEM.md`, `docs/PRD.md`, and `docs/ARCHITECTURE_&_SCHEMA.md`.
   - Confirm with the user (or current prompt) which phase (**Phase 1, 2, 3, or 4**) is active.

2. **Load Relevant Skills:**
   - All Phases -> read `.agents/skills/clean-architecture-testing/SKILL.md`.
   - Phase 1 -> read `.agents/skills/ecommerce-ui-builder/SKILL.md`.
   - Phase 2 -> read `.agents/skills/prisma-commerce-schema/SKILL.md` and `.agents/skills/auth-storage-security/SKILL.md`.
   - Phase 3 -> read `.agents/skills/payment-shipping-adapter/SKILL.md`, `.agents/skills/prisma-commerce-schema/SKILL.md`, and `.agents/skills/auth-storage-security/SKILL.md`.
   - Phase 4 -> read `.agents/skills/ecommerce-ui-builder/SKILL.md`, `.agents/skills/auth-storage-security/SKILL.md`, and `.agents/skills/read-only-audit/SKILL.md`.

3. **Check-Before-Create & Plan Before Coding:**
   - Inspect existing components (`src/components/`), hooks (`src/hooks/`), and domain/service modules (`src/lib/`) before proposing new ones. Reuse or extend existing modules wherever possible.
   - Outline the exact files to create/modify for the active phase only. Do not pull tasks from later phases.

4. **Implement Incrementally:**
   - Write clean, modular TypeScript following `.agents/rules/01-core-engineering.md` through `06-lessons-and-graphify.md`.
   - Keep business logic strictly inside `src/lib/domain/` and `src/lib/services/`, Prisma access inside `src/lib/repositories/`, and UI strictly presentational inside `src/components/` and `src/app/`.
   - If any unexpected error or correction occurs during implementation, append a lesson entry to `.agents/LESSONS.md`.

5. **Mandatory Testing, Responsive QA & Verification Gate:**
   - Write or update unit tests (Vitest + Testing Library) for every new/modified component, hook, domain function, and service (set up Vitest + Testing Library in Phase 1).
   - Run `npm test` and confirm **100% of unit tests pass** (never proceed or report done with failing tests).
   - Run `npx tsc --noEmit`.
   - Run `npm run lint` (if configured).
   - Run `npm run build`.
   - If UI was added or updated (especially Phase 1, 3, or 4), inspect rendered views at mobile (`375px`) and desktop (`1280px`) viewports using the browser tool to verify mobile-first responsiveness, zero overflow, and professional boutique UI quality (zero AI slop).

6. **Refresh Graph & Checkpoint Summary:**
   - Refresh Graphify incrementally (`/graphify . --update`) so `graphify-out/` reflects the newly built modules.
   - Present a concise summary of completed deliverables, verification output, and any manual setup needed (e.g., `.env.local` keys) — then **stop and wait for user review** before starting the next phase.
