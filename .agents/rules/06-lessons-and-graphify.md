---
trigger: always_on
description: Prevent repeating past mistakes via .agents/LESSONS.md and enforce Graphify knowledge-graph-first codebase exploration and maintenance.
---

# Rule 06: Zero Repeated Mistakes & Graphify Workflow

## 1. Never Repeat the Same Mistake (Lessons-Learned Loop)

1. **Read Before Acting:**
   - Before starting any new phase, feature, refactor, or bug fix, read `.agents/LESSONS.md` to review past mistakes, root causes, and active guardrails.
2. **Record Every Fix & Correction Immediately:**
   - Whenever a bug, build failure, schema/type mismatch, UI regression, or user correction occurs, append a concise entry to `.agents/LESSONS.md` with:
     - **Date & Area**
     - **What Went Wrong** (symptom)
     - **Root Cause**
     - **Prevention Rule** (concrete check/action so it cannot happen again)
   - If the lesson represents a general engineering or UI rule, promote it into the relevant `.agents/rules/*.md` file as well.
3. **Verify Against Past Pitfalls:**
   - Before marking any task done, verify the change does not re-introduce any pitfall documented in `.agents/LESSONS.md`.

## 2. Graphify Knowledge Graph Discipline

1. **Query Graph First (`graphify-out/`):**
   - Whenever `graphify-out/graph.json` exists and a task requires understanding project architecture, cross-file dependencies, or existing modules/components, consult Graphify first (`graphify query "<question>"` or `graphify-out/GRAPH_REPORT.md`) before doing broad manual directory scans.
2. **Keep the Graph Fresh:**
   - After completing a phase milestone, adding major modules/components, or updating `/docs` specs, refresh the knowledge graph incrementally (`/graphify . --update`) so architectural visibility stays accurate.
3. **Repository Hygiene:**
   - Treat `graphify-out/` as generated knowledge-graph output; keep `.gitignore` aligned with the user's preference on whether to track `graphify-out/GRAPH_REPORT.md` / `graph.json` or ignore the entire folder.
