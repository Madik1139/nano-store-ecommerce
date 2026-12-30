---
description: Add a new feature or refinement to NANO STORE without breaking design tokens, Clean Architecture, stock invariants, portability, or past lessons.
---

# Workflow: Add Feature Safely

1. **Context, Lessons & Reuse Check:**
   - Read `.agents/LESSONS.md` to ensure the change won't trigger a documented pitfall.
   - Query Graphify (`graphify query "<topic>"`) if `graphify-out/graph.json` exists to inspect affected modules and callers.
   - Compare the requested feature against `docs/PRD.md` and `docs/ARCHITECTURE_&_SCHEMA.md`.
   - **Check-Before-Create:** Inspect `src/components/`, `src/hooks/`, and `src/lib/` to reuse or extend existing components/services before creating new ones.

2. **Guardrails Check (Rules 01–06):**
   - `01-core-engineering.md`: strict TypeScript, shared Zod validation, server-side auth, zero Vercel vendor lock-in, external storage only.
   - `02-design-system-and-ui.md`: 60-30-10 colors, 3:4 images, `tabular-nums`, mobile ergonomics (`44px` targets, bottom sheet, sticky CTA).
   - `03-domain-invariants.md`: atomic stock, lazy expiry, server-authoritative pricing, adapter isolation, kids -> adult compatibility.
   - `05-clean-architecture-and-code.md`: strict UI vs business logic separation (`UI` -> `Entrypoints` -> `Domain/Services` -> `Repositories/Adapters`), Check-Before-Create reuse, typed domain errors (`src/lib/errors.ts`).
   - `06-lessons-and-graphify.md`: verify no regression against `.agents/LESSONS.md`.

3. **Implement & Unit Test (Mandatory):**
   - Implement the minimal, cohesive change inside the right architectural layer, writing mobile-first responsive UI with boutique craft (zero AI slop).
   - Write or update unit tests for every added/modified component, hook, domain helper, or service.
   - If the change alters data schema or locked MVP scope, note the update clearly (update `/docs` only if user approves).

4. **Verify (100% Green) & Refresh Graph:**
   - Run `npm test` and confirm **all unit tests pass**.
   - Run `npx tsc --noEmit`, `npm run lint` (if configured), and `npm run build`.
   - For UI changes, verify mobile (`375px`) and desktop (`1280px`) layouts have zero overflow and crisp visual polish.
   - If new modules/components were added, run `/graphify . --update` to keep the knowledge graph fresh.
   - Summarize modified files, test results, and verification output.
