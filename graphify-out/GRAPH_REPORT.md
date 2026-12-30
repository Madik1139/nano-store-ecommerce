# Graph Report - e-commerce  (2026-12-30)

## Corpus Check
- 111 files · ~29,462 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 482 nodes · 1151 edges · 22 communities (17 shown, 5 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 34 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Storefront UI Components
- Module Group 1: next.config.ts
- Workflows, Lessons & Verification Gates
- Storefront UI Components (2)
- Blueprint Architecture, Schema & Roadmap
- Pure Domain Business Rules
- Storefront UI Components (3)
- Design System UI Primitives
- Module Group 8: tsconfig.json
- Module Group 9: dependencies
- Design System UI Primitives (2)
- Backend Skills: Auth, Schema & Adapters
- Module Group 12: devDependencies
- Module Group 13: eslint.config.mjs
- Module Group 14: package.json
- Storefront UI Components (4)
- Module Group 16: scripts
- Module Group 17: IDR Integer Currency Formatting 
- Module Group 18: Server-Authoritative Pricing & A
- Module Group 19: Graphify Knowledge-Graph-First C
- Module Group 20: vercel.json
- Module Group 21: postcss.config.mjs

## God Nodes (most connected - your core abstractions)
1. `cn()` - 31 edges
2. `Button` - 25 edges
3. `vitest` - 23 edges
4. `ProductDTO` - 20 edges
5. `lucide-react` - 19 edges
6. `next` - 19 edges
7. `CategoryDTO` - 17 edges
8. `compilerOptions` - 17 edges
9. `CatalogView()` - 16 edges
10. `ProductDetailClient()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Zero-Cost Hosting & VPS Upgrade Path` --semantically_similar_to--> `Zero Vendor Lock-In & VPS Upgrade Baseline`  [INFERRED] [semantically similar]
  README.md → docs/ARCHITECTURE_&_SCHEMA.md
- `Workflow: Phase Kickoff` --implements--> `Strict Phased Execution (No Scope Creep)`  [INFERRED]
  .agents/workflows/phase-kickoff.md → .agents/rules/04-workflow-and-safety.md
- `NANO STORE Antigravity Starter Kit (v2)` --references--> `Architecture & Database Schema Specification`  [EXTRACTED]
  README.md → docs/ARCHITECTURE_&_SCHEMA.md
- `NANO STORE Antigravity Starter Kit (v2)` --references--> `Phased Implementation Plan (4 Phases)`  [EXTRACTED]
  README.md → docs/IMPLEMENTATION_PLAN.md
- `NANO STORE Antigravity Starter Kit (v2)` --references--> `NANO STORE MVP Product Requirements Document (PRD)`  [EXTRACTED]
  README.md → docs/PRD.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Mobile-First Boutique Design System & Anti-AI-Slop Enforcement** — agents_rules_02_design_system_and_ui_doc, agents_skills_ecommerce_ui_builder_skill_doc, agents_lessons_l005_mobile_first_anti_ai_slop, agents_skills_read_only_audit_skill_portability_ux_arch_checks [EXTRACTED 1.00]
- **Clean Architecture & Domain Testing Enforcement System** — agents_rules_05_clean_architecture_and_code_doc, agents_skills_clean_architecture_testing_skill_doc, agents_lessons_l001_clean_ui_separation, agents_workflows_add_feature_safely_doc [EXTRACTED 1.00]
- **Phased Verification Gate, Read-Only Audit & Lessons-Learned Feedback Loop** — agents_lessons_doc, agents_rules_04_workflow_and_safety_doc, agents_workflows_phase_kickoff_doc, agents_workflows_debug_and_record_lesson_doc, agents_skills_read_only_audit_skill_doc [EXTRACTED 1.00]
- **Atomic Order Checkout & Stock Expiry Flow** — docs_prd_checkout_track_order, docs_prd_order_lifecycle, docs_architecture_schema_atomic_stock_control, docs_architecture_schema_lazy_expiry_strategy, docs_architecture_schema_model_order_payment [EXTRACTED 1.00]
- **4-Phase NANO STORE Delivery Roadmap** — docs_implementation_plan_phase_1, docs_implementation_plan_phase_2, docs_implementation_plan_phase_3, docs_implementation_plan_phase_4 [EXTRACTED 1.00]
- **Zero Vendor Lock-In Vercel-to-VPS Portability Stack** — readme_infrastructure_upgrade_path, docs_architecture_schema_tech_stack, docs_architecture_schema_vps_portability, docs_architecture_schema_lazy_expiry_strategy [EXTRACTED 1.00]
- **Zero Vendor Lock-In & Vercel Hobby to VPS Portability** — agents_rules_01_core_engineering_zero_vendor_lock_in, agents_rules_03_domain_invariants_lazy_expiry_check, agents_skills_prisma_commerce_schema_skill_schema_portability [INFERRED 0.95]
- **Atomic Order Stock Deduction, Lazy Expiry & Webhook Restoration** — agents_skills_prisma_commerce_schema_skill_atomic_order_creation, agents_skills_prisma_commerce_schema_skill_lazy_expiry_restoration, agents_skills_auth_storage_security_skill_cron_secret_protection, agents_skills_payment_shipping_adapter_skill_midtrans_adapter [INFERRED 0.95]

## Communities (22 total, 5 thin omitted)

### Community 0 - "Storefront UI Components"
Cohesion: 0.08
Nodes (47): AudienceSwitcherProps, CatalogFiltersProps, CatalogViewProps, FooterProps, HeroBannerProps, NavbarProps, ProductCard(), ProductCardProps (+39 more)

### Community 1 - "Module Group 1: next.config.ts"
Cohesion: 0.09
Nodes (39): nextConfig, class-variance-authority, lucide-react, next, react, inter, metadata, plusJakartaSans (+31 more)

### Community 2 - "Workflows, Lessons & Verification Gates"
Cohesion: 0.06
Nodes (50): LESSONS.md — NANO STORE Engineering Guardrails, L-001: Separate Business Logic from UI & Check Before Create, L-002: Vercel Hobby Cron & Zero Vendor Lock-In, L-003: Atomic Stock & Server-Authoritative Pricing, L-004: Mandatory Unit Tests & Full Verification, L-005: Mobile-First Responsive & Anti-AI-Slop Boutique UI/UX, Boutique Fashion Craft & Anti-AI-Slop Standard, 60-30-10 Sky Blue & Blossom Pink Color Discipline (+42 more)

### Community 3 - "Storefront UI Components (2)"
Cohesion: 0.13
Nodes (21): @testing-library/react, @testing-library/user-event, vitest, CartDrawer(), mockPush, mockPush, mockPush, KIDS_BOTTOM_SIZE_CHART (+13 more)

### Community 4 - "Blueprint Architecture, Schema & Roadmap"
Cohesion: 0.12
Nodes (24): Architecture & Database Schema Specification, Order, OrderItem & Payment Prisma Models, Product, ProductVariant, ProductImage, Category & SizeChartTemplate Models, ShippingCache & AreaSearchCache Prisma Models, StoreSetting, BankAccount & Banner Prisma Models, User & Address Prisma Models, PaymentAdapter (ManualTransferAdapter & MidtransAdapter), ShippingAdapter (RajaOngkirV2Adapter + DB Caching) (+16 more)

### Community 5 - "Pure Domain Business Rules"
Cohesion: 0.15
Nodes (14): ALLOWED_ORDER_TRANSITIONS, assertCanTransitionOrderStatus(), canTransitionOrderStatus(), DomainError, ExternalProviderError, ForbiddenError, GENERIC_SYSTEM_ERROR_MESSAGE, InsufficientStockError (+6 more)

### Community 6 - "Storefront UI Components (3)"
Cohesion: 0.18
Nodes (15): ProductDetailPage(), ProductDetailPageProps, ProductDetailClient(), ProductGallery(), SizeChartModal(), SizeChartModalProps, DialogContent, DialogDescription() (+7 more)

### Community 7 - "Design System UI Primitives"
Cohesion: 0.14
Nodes (16): BadgeProps, OrderStatusBadge(), OrderStatusBadgeProps, STATUS_VARIANT_MAP, AgeGroupId, CATALOG_SORT_OPTIONS, ORDER_STATUS_LABELS, ORDER_STATUSES (+8 more)

### Community 8 - "Module Group 8: tsconfig.json"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 9 - "Module Group 9: dependencies"
Cohesion: 0.11
Nodes (19): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @radix-ui/react-dialog@^1.1.14, @radix-ui/react-slot@^1.2.3, react@^19.1.0 (+11 more)

### Community 10 - "Design System UI Primitives (2)"
Cohesion: 0.18
Nodes (13): CatalogLoading(), CatalogGridFallback(), CatalogPage(), CatalogPageProps, metadata, ProductDetailLoading(), ProductCardSkeleton(), Skeleton() (+5 more)

### Community 11 - "Backend Skills: Auth, Schema & Adapters"
Cohesion: 0.16
Nodes (18): Auth.js v5 Authentication, CRON_SECRET Timing-Safe Protection, Skill: Auth, External Storage & Security, Public Track Order (/lacak) Anti-Enumeration, Centralized Server Guards (requireAdmin / requireAuth), External Media StorageProvider (Cloudinary / R2), Server-Side Upload Validation, Adapter Clean Architecture Boundary (+10 more)

### Community 12 - "Module Group 12: devDependencies"
Cohesion: 0.11
Nodes (18): devDependencies, eslint@^9.28.0, eslint-config-next@^15.3.3, tailwindcss@^4.1.8, @tailwindcss/postcss@^4.1.8, @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, @types/node@^22.15.29 (+10 more)

### Community 13 - "Module Group 13: eslint.config.mjs"
Cohesion: 0.17
Nodes (8): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3.3.1, @vitejs/plugin-react@^4.5.2, @eslint/eslintrc, @vitejs/plugin-react

### Community 14 - "Module Group 14: package.json"
Cohesion: 0.17
Nodes (11): react-dom@^19.1.0, jsdom@^26.1.0, @testing-library/jest-dom@^6.6.3, @types/react@^19.1.6, name, private, version, jsdom (+3 more)

### Community 15 - "Storefront UI Components (4)"
Cohesion: 0.30
Nodes (7): StorefrontLayout(), AnnouncementBar(), AnnouncementBarProps, Footer(), POLICY_TEXT, buildWhatsAppUrl(), normalizeIndonesianPhone()

### Community 16 - "Module Group 16: scripts"
Cohesion: 0.25
Nodes (8): scripts, build, dev, lint, start, test, test:watch, typecheck

## Knowledge Gaps
- **15 isolated node(s):** `Mandatory Context Reading Order (Design -> PRD -> Architecture -> Plan)`, `Pre-Implementation Lessons, Graphify & Reuse Check`, `Permanent Prevention Rule Recording in LESSONS.md & Rules`, `Deployment Readiness Checklist`, `ShippingCache & AreaSearchCache Prisma Models` (+10 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 118 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `Storefront UI Components (2)` to `Storefront UI Components`, `Pure Domain Business Rules`, `Storefront UI Components (3)`, `Design System UI Primitives`, `Design System UI Primitives (2)`, `Module Group 12: devDependencies`, `Module Group 13: eslint.config.mjs`, `Module Group 14: package.json`, `Storefront UI Components (4)`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **What connects `Mandatory Context Reading Order (Design -> PRD -> Architecture -> Plan)`, `Pre-Implementation Lessons, Graphify & Reuse Check`, `Permanent Prevention Rule Recording in LESSONS.md & Rules` to the rest of the system?**
  _15 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Storefront UI Components` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Module Group 1: next.config.ts` to `Storefront UI Components`, `Storefront UI Components (2)`, `Storefront UI Components (3)`, `Module Group 9: dependencies`, `Design System UI Primitives (2)`, `Module Group 14: package.json`, `Storefront UI Components (4)`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `Module Group 1: next.config.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08960573476702509 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Module Group 1: next.config.ts` to `Storefront UI Components (2)`, `Storefront UI Components (3)`, `Module Group 9: dependencies`, `Module Group 14: package.json`, `Storefront UI Components (4)`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `Workflows, Lessons & Verification Gates` be split into smaller, more focused modules?**
  _Cohesion score 0.06285714285714286 - nodes in this community are weakly interconnected._