# Graph Report - e-commerce  (2026-12-30)

## Corpus Check
- 138 files · ~38,053 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .prisma 1)

## Summary
- 715 nodes · 1721 edges · 33 communities (23 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1838e24e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Storefront UI Components
- CatalogView.tsx
- Workflows, Lessons & Verification Gates
- Storefront UI Components (2)
- Blueprint Architecture, Schema & Roadmap
- postgres
- errors.ts
- constants.ts
- Module Group 8: tsconfig.json
- Module Group 9: dependencies
- Design System UI Primitives (2)
- Backend Skills: Auth, Schema & Adapters
- Module Group 12: devDependencies
- Module Group 13: eslint.config.mjs
- package.json
- auth-actions.ts
- Module Group 16: scripts
- Module Group 17: IDR Integer Currency Formatting 
- Module Group 18: Server-Authoritative Pricing & A
- Module Group 19: Graphify Knowledge-Graph-First C
- Module Group 20: vercel.json
- Module Group 21: postcss.config.mjs
- lib/auth.ts
- AdminLoginForm.tsx
- UserRole
- order-lookup-repository.ts
- upload.ts
- app/layout.tsx
- @prisma/client
- eslint@^9.28.0
- { GET, POST }
- tailwindcss@^4.1.8
- typescript@^5.8.3

## God Nodes (most connected - your core abstractions)
1. `vitest` - 34 edges
2. `Button` - 31 edges
3. `cn()` - 31 edges
4. `next` - 26 edges
5. `ProductDTO` - 24 edges
6. `lucide-react` - 22 edges
7. `CategoryDTO` - 20 edges
8. `compilerOptions` - 17 edges
9. `scripts` - 16 edges
10. `CatalogView()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Zero-Cost Hosting & VPS Upgrade Path` --semantically_similar_to--> `Zero Vendor Lock-In & VPS Upgrade Baseline`  [INFERRED] [semantically similar]
  README.md → docs/ARCHITECTURE_&_SCHEMA.md
- `seedAdminUser()` --calls--> `hashPassword()`  [EXTRACTED]
  prisma/seed.ts → src/lib/security/password.ts
- `ProductCardProps` --references--> `ProductDTO`  [EXTRACTED]
  src/components/storefront/ProductCard.tsx → src/lib/domain/types.ts
- `UploadableOrderRecord` --references--> `OrderStatus`  [EXTRACTED]
  src/lib/repositories/order-lookup-repository.ts → src/lib/constants.ts
- `AuthUserRecord` --references--> `UserRole`  [EXTRACTED]
  src/lib/repositories/user-repository.ts → src/lib/domain/auth.ts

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

## Communities (33 total, 10 thin omitted)

### Community 0 - "Storefront UI Components"
Cohesion: 0.08
Nodes (40): AudienceSwitcherProps, CatalogFiltersProps, CatalogViewProps, Footer(), FooterProps, HeroBannerProps, NavbarProps, ProductDetailClientProps (+32 more)

### Community 1 - "CatalogView.tsx"
Cohesion: 0.07
Nodes (45): nextConfig, class-variance-authority, lucide-react, next, react, dynamic, ProtectedAdminLayout(), AdminHomePage() (+37 more)

### Community 2 - "Workflows, Lessons & Verification Gates"
Cohesion: 0.06
Nodes (50): LESSONS.md — NANO STORE Engineering Guardrails, L-001: Separate Business Logic from UI & Check Before Create, L-002: Vercel Hobby Cron & Zero Vendor Lock-In, L-003: Atomic Stock & Server-Authoritative Pricing, L-004: Mandatory Unit Tests & Full Verification, L-005: Mobile-First Responsive & Anti-AI-Slop Boutique UI/UX, Boutique Fashion Craft & Anti-AI-Slop Standard, 60-30-10 Sky Blue & Blossom Pink Color Discipline (+42 more)

### Community 3 - "Storefront UI Components (2)"
Cohesion: 0.08
Nodes (43): main(), prisma, seedAdminUser(), seedBankAccounts(), seedBanners(), seedCategories(), seedProducts(), seedSizeChartTemplates() (+35 more)

### Community 4 - "Blueprint Architecture, Schema & Roadmap"
Cohesion: 0.12
Nodes (24): Architecture & Database Schema Specification, Order, OrderItem & Payment Prisma Models, Product, ProductVariant, ProductImage, Category & SizeChartTemplate Models, ShippingCache & AreaSearchCache Prisma Models, StoreSetting, BankAccount & Banner Prisma Models, User & Address Prisma Models, PaymentAdapter (ManualTransferAdapter & MidtransAdapter), ShippingAdapter (RajaOngkirV2Adapter + DB Caching) (+16 more)

### Community 5 - "postgres"
Cohesion: 0.11
Nodes (18): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries, test, timeout, container_name (+10 more)

### Community 6 - "errors.ts"
Cohesion: 0.05
Nodes (57): POST(), runtime, executeUploadMock, UPLOAD_LIMITS, ALLOWED_ORDER_TRANSITIONS, assertCanTransitionOrderStatus(), canTransitionOrderStatus(), FAKE_BYTES (+49 more)

### Community 7 - "constants.ts"
Cohesion: 0.07
Nodes (48): @testing-library/react, @testing-library/user-event, dynamic, StorefrontLayout(), AnnouncementBar(), AnnouncementBarProps, AudienceSwitcher(), CartDrawer() (+40 more)

### Community 8 - "Module Group 8: tsconfig.json"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 9 - "Module Group 9: dependencies"
Cohesion: 0.10
Nodes (20): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, next-auth@^5.0.0-beta.32, @radix-ui/react-dialog@^1.1.14, @radix-ui/react-slot@^1.2.3 (+12 more)

### Community 10 - "Design System UI Primitives (2)"
Cohesion: 0.17
Nodes (14): CatalogLoading(), CatalogGridFallback(), CatalogPage(), CatalogPageProps, dynamic, metadata, ProductDetailLoading(), ProductCardSkeleton() (+6 more)

### Community 11 - "Backend Skills: Auth, Schema & Adapters"
Cohesion: 0.16
Nodes (18): Auth.js v5 Authentication, CRON_SECRET Timing-Safe Protection, Skill: Auth, External Storage & Security, Public Track Order (/lacak) Anti-Enumeration, Centralized Server Guards (requireAdmin / requireAuth), External Media StorageProvider (Cloudinary / R2), Server-Side Upload Validation, Adapter Clean Architecture Boundary (+10 more)

### Community 12 - "Module Group 12: devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, eslint-config-next@^15.3.3, prisma@^6.9.0, @testing-library/jest-dom@^6.6.3, @testing-library/react@^16.3.0, @testing-library/user-event@^14.6.1, @types/node@^22.15.29, @types/react@^19.1.6 (+8 more)

### Community 13 - "Module Group 13: eslint.config.mjs"
Cohesion: 0.17
Nodes (8): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3.3.1, @vitejs/plugin-react@^4.5.2, @eslint/eslintrc, @vitejs/plugin-react

### Community 14 - "package.json"
Cohesion: 0.17
Nodes (11): jsdom@^26.1.0, @tailwindcss/postcss@^4.1.8, tsx@^4.23.18, name, prisma, seed, private, version (+3 more)

### Community 15 - "auth-actions.ts"
Cohesion: 0.26
Nodes (10): AuthActionState, loginAdminAction(), loginCustomerGoogleAction(), signOutToAdminLoginAction(), signOutToHomeAction(), AdminLoginForm(), AdminLoginFormProps, INITIAL_STATE (+2 more)

### Community 16 - "Module Group 16: scripts"
Cohesion: 0.12
Nodes (16): scripts, build, db:down, db:generate, db:push, db:seed, db:setup, db:studio (+8 more)

### Community 22 - "lib/auth.ts"
Cohesion: 0.21
Nodes (11): next-auth, runtime, AccountPage(), dynamic, metadata, auth, authConfig, handlers (+3 more)

### Community 23 - "AdminLoginForm.tsx"
Cohesion: 0.23
Nodes (12): AdminLoginPage(), AdminLoginPageProps, dynamic, metadata, AUTH_SESSION_COOKIE_NAMES, hasAuthSessionCookie(), isAdminLoginPath(), isAdminRole() (+4 more)

### Community 24 - "UserRole"
Cohesion: 0.19
Nodes (9): AuthenticatedActor, UserRole, PrismaUserRepository, userRepository, @auth/core/jwt, JWT, next-auth, Session (+1 more)

### Community 25 - "order-lookup-repository.ts"
Cohesion: 0.21
Nodes (7): globalForPrisma, prisma, orderLookupRepository, PrismaOrderLookupRepository, UploadableOrderRecord, AuthUserRecord, UploadServiceDeps

### Community 26 - "upload.ts"
Cohesion: 0.21
Nodes (9): zod@^3.25.56, zod, UPLOAD_FOLDERS, AdminLoginInput, adminLoginSchema, uploadFolderSchema, UploadMetadataInput, uploadMetadataSchema (+1 more)

### Community 27 - "app/layout.tsx"
Cohesion: 0.29
Nodes (4): inter, metadata, plusJakartaSans, viewport

## Knowledge Gaps
- **16 isolated node(s):** `{ GET, POST }`, `Public Track Order (/lacak) Anti-Enumeration`, `Adapter Clean Architecture Boundary`, `Idempotent Prisma Seed Script`, `IDR Integer Currency Formatting & id-ID Locale` (+11 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 193 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `Storefront UI Components (2)` to `Storefront UI Components`, `CatalogView.tsx`, `errors.ts`, `constants.ts`, `Design System UI Primitives (2)`, `Module Group 12: devDependencies`, `Module Group 13: eslint.config.mjs`, `package.json`, `auth-actions.ts`, `AdminLoginForm.tsx`, `upload.ts`?**
  _High betweenness centrality (0.110) - this node is a cross-community bridge._
- **What connects `{ GET, POST }`, `Public Track Order (/lacak) Anti-Enumeration`, `Adapter Clean Architecture Boundary` to the rest of the system?**
  _16 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Storefront UI Components` be split into smaller, more focused modules?**
  _Cohesion score 0.0764423076923077 - nodes in this community are weakly interconnected._
- **Why does `next` connect `CatalogView.tsx` to `Storefront UI Components`, `errors.ts`, `constants.ts`, `Module Group 9: dependencies`, `Design System UI Primitives (2)`, `package.json`, `lib/auth.ts`, `AdminLoginForm.tsx`, `app/layout.tsx`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Should `CatalogView.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07370600414078675 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `CatalogView.tsx` to `Storefront UI Components`, `constants.ts`, `Module Group 9: dependencies`, `package.json`, `auth-actions.ts`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `Workflows, Lessons & Verification Gates` be split into smaller, more focused modules?**
  _Cohesion score 0.06285714285714286 - nodes in this community are weakly interconnected._