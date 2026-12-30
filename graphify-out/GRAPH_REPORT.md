# Graph Report - e-commerce  (2026-12-30)

## Corpus Check
- 205 files · ~63,069 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .prisma 1)

## Summary
- 1078 nodes · 2968 edges · 42 communities (36 shown, 6 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 50 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `177ed74a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- domain/types.ts
- db.ts
- Workflows, Lessons & Verification Gates
- Storefront UI Components (2)
- Blueprint Architecture, Schema & Roadmap
- postgres
- errors.ts
- midtrans.ts
- Module Group 8: tsconfig.json
- Module Group 9: dependencies
- Design System UI Primitives (2)
- Backend Skills: Auth, Schema & Adapters
- package.json
- Module Group 13: eslint.config.mjs
- http.ts
- expire-orders/route.ts
- Module Group 16: scripts
- Module Group 17: IDR Integer Currency Formatting 
- Module Group 18: Server-Authoritative Pricing & A
- Module Group 19: Graphify Knowledge-Graph-First C
- Module Group 20: vercel.json
- Module Group 21: postcss.config.mjs
- lib/auth.ts
- errors.ts
- auth-actions.ts
- order-state.ts
- app/layout.tsx
- constants.ts
- formatIDR
- { GET, POST }
- midtrans.ts
- order-service.ts
- checkout-service.ts
- shipping-service.ts
- CheckoutClient.tsx
- account-actions.ts
- orderRepository
- PrismaOrderRepository
- checkout-actions.ts
- expire.ts
- order-repository.ts
- addressRepository

## God Nodes (most connected - your core abstractions)
1. `vitest` - 53 edges
2. `Button` - 45 edges
3. `next` - 39 edges
4. `ValidationError` - 33 edges
5. `cn()` - 31 edges
6. `lucide-react` - 30 edges
7. `formatIDR()` - 28 edges
8. `CheckoutClient()` - 24 edges
9. `ProductDTO` - 24 edges
10. `orderRepository` - 24 edges

## Surprising Connections (you probably didn't know these)
- `Zero-Cost Hosting & VPS Upgrade Path` --semantically_similar_to--> `Zero Vendor Lock-In & VPS Upgrade Baseline`  [INFERRED] [semantically similar]
  README.md → docs/ARCHITECTURE_&_SCHEMA.md
- `seedAdminUser()` --calls--> `hashPassword()`  [EXTRACTED]
  prisma/seed.ts → src/lib/security/password.ts
- `OrderStatusBadgeProps` --references--> `OrderStatus`  [EXTRACTED]
  src/components/ui/order-status-badge.tsx → src/lib/constants.ts
- `getCheckoutService()` --indirect_call--> `getPaymentProvider()`  [INFERRED]
  src/lib/services/checkout-service.ts → src/lib/adapters/payment/index.ts
- `makeDeps()` --calls--> `ManualTransferAdapter`  [EXTRACTED]
  src/lib/services/__tests__/checkout-service.test.ts → src/lib/adapters/payment/manual.ts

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

## Communities (42 total, 6 thin omitted)

### Community 0 - "domain/types.ts"
Cohesion: 0.06
Nodes (61): @prisma/client, AudienceSwitcherProps, CatalogFiltersProps, CatalogViewProps, FooterProps, HeroBannerProps, NavbarProps, ProductCardProps (+53 more)

### Community 1 - "db.ts"
Cohesion: 0.11
Nodes (15): AuthenticatedActor, globalForPrisma, prisma, UserRole, orderLookupRepository, PrismaOrderLookupRepository, AuthUserRecord, PrismaUserRepository (+7 more)

### Community 2 - "Workflows, Lessons & Verification Gates"
Cohesion: 0.06
Nodes (50): LESSONS.md — NANO STORE Engineering Guardrails, L-001: Separate Business Logic from UI & Check Before Create, L-002: Vercel Hobby Cron & Zero Vendor Lock-In, L-003: Atomic Stock & Server-Authoritative Pricing, L-004: Mandatory Unit Tests & Full Verification, L-005: Mobile-First Responsive & Anti-AI-Slop Boutique UI/UX, Boutique Fashion Craft & Anti-AI-Slop Standard, 60-30-10 Sky Blue & Blossom Pink Color Discipline (+42 more)

### Community 3 - "Storefront UI Components (2)"
Cohesion: 0.09
Nodes (30): main(), prisma, seedAdminUser(), seedBankAccounts(), seedBanners(), seedCategories(), seedProducts(), seedSizeChartTemplates() (+22 more)

### Community 4 - "Blueprint Architecture, Schema & Roadmap"
Cohesion: 0.12
Nodes (24): Architecture & Database Schema Specification, Order, OrderItem & Payment Prisma Models, Product, ProductVariant, ProductImage, Category & SizeChartTemplate Models, ShippingCache & AreaSearchCache Prisma Models, StoreSetting, BankAccount & Banner Prisma Models, User & Address Prisma Models, PaymentAdapter (ManualTransferAdapter & MidtransAdapter), ShippingAdapter (RajaOngkirV2Adapter + DB Caching) (+16 more)

### Community 5 - "postgres"
Cohesion: 0.11
Nodes (18): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries, test, timeout, container_name (+10 more)

### Community 6 - "errors.ts"
Cohesion: 0.09
Nodes (32): UPLOAD_LIMITS, FAKE_BYTES, JPEG_BYTES, PNG_BYTES, WEBP_BYTES, AllowedImageMimeType, buildStorageObjectKey(), detectImageMimeFromBytes() (+24 more)

### Community 7 - "midtrans.ts"
Cohesion: 0.23
Nodes (8): asNonEmptyString(), classifyMidtransTransactionStatus(), MidtransAdapter, MidtransAdapterConfig, SNAP_ENDPOINTS, verifyMidtransSignature(), ParsedPaymentWebhookEvent, InvalidSignatureError

### Community 8 - "Module Group 8: tsconfig.json"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 9 - "Module Group 9: dependencies"
Cohesion: 0.10
Nodes (20): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, @prisma/client@^6.9.0, @radix-ui/react-dialog@^1.1.14, @radix-ui/react-slot@^1.2.3 (+12 more)

### Community 10 - "Design System UI Primitives (2)"
Cohesion: 0.18
Nodes (13): CatalogLoading(), CatalogGridFallback(), CatalogPage(), CatalogPageProps, dynamic, metadata, ProductDetailLoading(), ProductCardSkeleton() (+5 more)

### Community 11 - "Backend Skills: Auth, Schema & Adapters"
Cohesion: 0.16
Nodes (18): Auth.js v5 Authentication, CRON_SECRET Timing-Safe Protection, Skill: Auth, External Storage & Security, Public Track Order (/lacak) Anti-Enumeration, Centralized Server Guards (requireAdmin / requireAuth), External Media StorageProvider (Cloudinary / R2), Server-Side Upload Validation, Adapter Clean Architecture Boundary (+10 more)

### Community 12 - "package.json"
Cohesion: 0.08
Nodes (33): devDependencies, eslint@^9.28.0, eslint-config-next@^15.3.3, jsdom@^26.1.0, prisma@^6.9.0, tailwindcss@^4.1.8, @tailwindcss/postcss@^4.1.8, @testing-library/jest-dom@^6.6.3 (+25 more)

### Community 13 - "Module Group 13: eslint.config.mjs"
Cohesion: 0.17
Nodes (8): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3.3.1, @vitejs/plugin-react@^4.5.2, @eslint/eslintrc, @vitejs/plugin-react

### Community 14 - "http.ts"
Cohesion: 0.13
Nodes (23): POST(), runtime, POST(), runtime, GET(), runtime, { searchAreasMock, getRatesMock }, POST() (+15 more)

### Community 15 - "expire-orders/route.ts"
Cohesion: 0.26
Nodes (7): dynamic, GET(), runtime, { expireStaleOrdersMock }, UnauthorizedError, sha256Buffer(), verifyCronBearerToken()

### Community 16 - "Module Group 16: scripts"
Cohesion: 0.12
Nodes (16): scripts, build, db:down, db:generate, db:push, db:seed, db:setup, db:studio (+8 more)

### Community 22 - "lib/auth.ts"
Cohesion: 0.15
Nodes (16): next-auth@^5.0.0-beta.32, next-auth, dynamic, ProtectedAdminLayout(), runtime, dynamic, StorefrontLayout(), AnnouncementBar() (+8 more)

### Community 23 - "errors.ts"
Cohesion: 0.15
Nodes (14): requiresAdminForUploadFolder(), DomainError, ForbiddenError, GENERIC_SYSTEM_ERROR_MESSAGE, InsufficientStockError, NotFoundError, OrderExpiredError, expireStaleOrders() (+6 more)

### Community 24 - "auth-actions.ts"
Cohesion: 0.08
Nodes (33): zod@^3.25.56, zod, AuthActionState, loginAdminAction(), loginCustomerGoogleAction(), signOutToAdminLoginAction(), signOutToHomeAction(), AdminLoginPage() (+25 more)

### Community 25 - "order-state.ts"
Cohesion: 0.52
Nodes (4): ALLOWED_ORDER_TRANSITIONS, assertCanTransitionOrderStatus(), canTransitionOrderStatus(), InvalidOrderTransitionError

### Community 27 - "app/layout.tsx"
Cohesion: 0.29
Nodes (4): inter, metadata, plusJakartaSans, viewport

### Community 28 - "constants.ts"
Cohesion: 0.29
Nodes (7): AgeGroupId, CATALOG_SORT_OPTIONS, PAYMENT_STATUS_LABELS, PRICE_RANGE_PRESETS, SHIPPING_CACHE_TTL_MS, STORE_DEFAULTS, pickAvailableUniqueCode()

### Community 29 - "formatIDR"
Cohesion: 0.30
Nodes (11): notifyAdmin(), formatAdminEmailContent(), ResendEmailOptions, sendResendAdminNotification(), formatTelegramAdminMessage(), sendTelegramAdminNotification(), TelegramNotificationOptions, BASE_PAYLOAD (+3 more)

### Community 31 - "midtrans.ts"
Cohesion: 0.25
Nodes (9): getPaymentProvider(), ManualTransferAdapter, MidtransEnvironment, CreatePaymentOrderContext, CreatePaymentResult, MidtransWebhookAction, PaymentProvider, PAYMENT_PROVIDERS (+1 more)

### Community 33 - "order-service.ts"
Cohesion: 0.06
Nodes (45): OrderActionResult, submitPaymentProofAction(), dynamic, OrderPaymentPage(), OrderPaymentPageProps, ActiveOrderNoticeProps, ALLOWED_UPLOAD_SET, OrderPaymentClient() (+37 more)

### Community 34 - "checkout-service.ts"
Cohesion: 0.20
Nodes (11): buildPaymentConfirmWhatsAppUrl(), buildWhatsAppUrl(), normalizeIndonesianPhone(), calculateOrderTotals(), buildShippingCacheKey(), calculateTotalWeightGram(), WeightedOrderItem, CheckoutActor (+3 more)

### Community 35 - "shipping-service.ts"
Cohesion: 0.09
Nodes (24): ShippingAreaComboboxProps, ApiEnvelope, getShippingProvider(), asString(), buildAreaLabel(), normalizeRajaOngkirAreas(), normalizeRajaOngkirRates(), RajaOngkirV2Adapter (+16 more)

### Community 38 - "CheckoutClient.tsx"
Cohesion: 0.05
Nodes (85): nextConfig, class-variance-authority, lucide-react, next, react, AdminHomePage(), dynamic, metadata (+77 more)

### Community 39 - "account-actions.ts"
Cohesion: 0.20
Nodes (14): AccountActionResult, deleteAddressAction(), saveAddressAction(), setDefaultAddressAction(), trackOrderAction(), CustomerAddressBook(), handleDelete(), handleSaveAddress() (+6 more)

### Community 40 - "orderRepository"
Cohesion: 0.14
Nodes (12): CustomerOrderHistoryProps, ExpireStaleOrdersOptions, ExpireStaleOrdersResult, orderRepository, OrderSummaryRecord, AccountServiceDeps, AdminOrderListDTO, adminOrderService (+4 more)

### Community 41 - "PrismaOrderRepository"
Cohesion: 0.16
Nodes (5): isUniqueConstraintError(), mapOrderToDetail(), parseBankAccounts(), PrismaOrderRepository, toInputJson()

### Community 42 - "checkout-actions.ts"
Cohesion: 0.20
Nodes (12): ActionResult, createOrderAction(), CheckoutPage(), dynamic, metadata, handleSubmit(), auth, CreatedOrderResultDTO (+4 more)

### Community 45 - "expire.ts"
Cohesion: 0.21
Nodes (6): PAYMENT_STATUSES, createOrderExpiryService(), defaultOrderExpiryService, OrderExpiryStore, PrismaOrderExpiryStore, RestorableOrderTargetStatus

### Community 46 - "order-repository.ts"
Cohesion: 0.13
Nodes (16): BankAccountSnapshot, DEFAULT_ACTIVE_COURIERS, PaymentStatus, AuthoritativeVariantRecord, CreateOrderAtomicInput, CreateOrderItemSnapshotInput, ORDER_DETAIL_INCLUDE, OrderPaymentDTO (+8 more)

### Community 48 - "addressRepository"
Cohesion: 0.12
Nodes (11): CustomerAddressBookProps, ADDRESS_SELECT, addressRepository, PrismaAddressRepository, SaveAddressRecordInput, SavedAddressDTO, AccountActor, accountService (+3 more)

## Knowledge Gaps
- **16 isolated node(s):** `{ GET, POST }`, `Public Track Order (/lacak) Anti-Enumeration`, `Adapter Clean Architecture Boundary`, `Idempotent Prisma Seed Script`, `IDR Integer Currency Formatting & id-ID Locale` (+11 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 301 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `Storefront UI Components (2)` to `domain/types.ts`, `errors.ts`, `midtrans.ts`, `Design System UI Primitives (2)`, `package.json`, `Module Group 13: eslint.config.mjs`, `http.ts`, `expire-orders/route.ts`, `errors.ts`, `auth-actions.ts`, `order-state.ts`, `constants.ts`, `formatIDR`, `order-service.ts`, `checkout-service.ts`, `shipping-service.ts`, `CheckoutClient.tsx`, `expire.ts`, `order-repository.ts`, `addressRepository`?**
  _High betweenness centrality (0.112) - this node is a cross-community bridge._
- **What connects `{ GET, POST }`, `Public Track Order (/lacak) Anti-Enumeration`, `Adapter Clean Architecture Boundary` to the rest of the system?**
  _16 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `domain/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.056948798328108674 - nodes in this community are weakly interconnected._
- **Why does `next` connect `CheckoutClient.tsx` to `domain/types.ts`, `order-service.ts`, `account-actions.ts`, `Module Group 9: dependencies`, `checkout-actions.ts`, `Design System UI Primitives (2)`, `package.json`, `http.ts`, `lib/auth.ts`, `auth-actions.ts`, `app/layout.tsx`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11333333333333333 - nodes in this community are weakly interconnected._
- **Why does `Button` connect `CheckoutClient.tsx` to `auth-actions.ts`, `order-service.ts`, `lib/auth.ts`, `account-actions.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `Workflows, Lessons & Verification Gates` be split into smaller, more focused modules?**
  _Cohesion score 0.06285714285714286 - nodes in this community are weakly interconnected._