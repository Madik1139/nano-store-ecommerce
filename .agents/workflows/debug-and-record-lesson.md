---
description: Investigate and fix bugs or build failures systematically, verify the root cause, and record a permanent prevention guardrail in .agents/LESSONS.md so the same mistake is never repeated.
---

# Workflow: Debug & Record Lesson

Use this workflow whenever a bug, TypeScript error, build failure, concurrency issue, UI regression, or user correction occurs.

1. **Reproduce & Isolate:**
   - Capture the exact error message, failing route/component, and minimal reproduction steps.
   - Check `.agents/LESSONS.md` first to verify whether a known guardrail already covers this issue.

2. **Trace Impact with Graphify:**
   - If `graphify-out/graph.json` exists, run `graphify query` or `graphify path` to inspect callers, dependent modules, and architectural boundaries before editing code.

3. **Fix Root Cause (Not Symptom):**
   - Apply the fix in the proper Clean Architecture layer (`domain/`, `services/`, `repositories/`, `adapters/`, or `components/`).
   - Never silence errors with `as any`, empty `catch {}`, or bypassing validation/auth checks.
   - Add or update a regression unit test covering the exact bug scenario (domain, service, hook, or component).

4. **Verify Thoroughly (100% Green):**
   - Run `npm test` and verify **all unit tests pass** (including the new regression test).
   - Run `npx tsc --noEmit`.
   - Run `npm run lint` (if configured).
   - Run `npm run build`.

5. **Record Permanent Prevention Rule:**
   - Append a concise entry (`L-XXX`) to `.agents/LESSONS.md` documenting: Date & Area, What Went Wrong, Root Cause, and Prevention Rule.
   - If the lesson represents a general architectural, UI, or security standard, also promote a short guardrail into the appropriate `.agents/rules/*.md` file.
   - If files/modules were added or refactored significantly, refresh Graphify (`/graphify . --update`).
