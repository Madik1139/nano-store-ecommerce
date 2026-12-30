# Graph Report - e-commerce  (2026-12-30)

## Corpus Check
- 204 files · ~62,801 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .prisma 1)

## Summary
- 1077 nodes · 2955 edges · 49 communities (42 shown, 7 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 50 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `177ed74a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- domain/types.ts
- ProductDetailClient.tsx
- Workflows, Lessons & Verification Gates
- Storefront UI Components (2)
- Blueprint Architecture, Schema & Roadmap
- postgres
- errors.ts
- CatalogView.tsx
- Module Group 8: tsconfig.json
- Module Group 9: dependencies
- Design System UI Primitives (2)
- Backend Skills: Auth, Schema & Adapters
- package.json
- Module Group 13: eslint.config.mjs
- http.ts
- recent-orders-store.ts
- Module Group 16: scripts
- Module Group 17: IDR Integer Currency Formatting 
- Module Group 18: Server-Authoritative Pricing & A
- Module Group 19: Graphify Knowledge-Graph-First C
- Module Group 20: vercel.json
- Module Group 21: postcss.config.mjs
- lib/auth.ts
- errors.ts
- auth-actions.ts
- upload-service.ts
- zod
- app/layout.tsx
- constants.ts
- formatIDR
- { GET, POST }
- midtrans.ts
- CheckoutClient.tsx
- order-service.ts
- checkout-service.ts
- shipping-service.ts
- Button
- ProductGallery.tsx
- next
- ValidationError
- orderRepository
- PrismaOrderRepository
- checkout-actions.ts
- (storefront)/layout.tsx
- (storefront)/page.tsx
- expire.ts
- order-service.ts
- prisma
- addressRepository

## God Nodes (most connected - your core abstractions)
1. `vitest` - 52 edges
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
- `AudienceSwitcherProps` --references--> `Audience`  [EXTRACTED]
  src/components/storefront/AudienceSwitcher.tsx → src/lib/constants.ts
- `ProductCardProps` --references--> `ProductDTO`  [EXTRACTED]
  src/components/storefront/ProductCard.tsx → src/lib/domain/types.ts
- `ProductGalleryProps` --references--> `ProductImageDTO`  [EXTRACTED]
  src/components/storefront/ProductGallery.tsx → src/lib/domain/types.ts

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

## Communities (49 total, 7 thin omitted)

### Community 0 - "domain/types.ts"
Cohesion: 0.07
Nodes (54): CatalogFiltersProps, CatalogViewProps, FooterProps, HeroBannerProps, NavbarProps, ProductDetailClientProps, UseCatalogFiltersResult, useProductVariants() (+46 more)

### Community 1 - "ProductDetailClient.tsx"
Cohesion: 0.18
Nodes (13): dynamic, ProductDetailPage(), ProductDetailPageProps, AccountAuthCard(), AccountAuthCardProps, ProductCard(), ProductCardProps, ProductDetailClient() (+5 more)

### Community 2 - "Workflows, Lessons & Verification Gates"
Cohesion: 0.06
Nodes (50): LESSONS.md — NANO STORE Engineering Guardrails, L-001: Separate Business Logic from UI & Check Before Create, L-002: Vercel Hobby Cron & Zero Vendor Lock-In, L-003: Atomic Stock & Server-Authoritative Pricing, L-004: Mandatory Unit Tests & Full Verification, L-005: Mobile-First Responsive & Anti-AI-Slop Boutique UI/UX, Boutique Fashion Craft & Anti-AI-Slop Standard, 60-30-10 Sky Blue & Blossom Pink Color Discipline (+42 more)

### Community 3 - "Storefront UI Components (2)"
Cohesion: 0.10
Nodes (26): main(), prisma, seedAdminUser(), seedBankAccounts(), seedBanners(), seedCategories(), seedProducts(), seedSizeChartTemplates() (+18 more)

### Community 4 - "Blueprint Architecture, Schema & Roadmap"
Cohesion: 0.12
Nodes (24): Architecture & Database Schema Specification, Order, OrderItem & Payment Prisma Models, Product, ProductVariant, ProductImage, Category & SizeChartTemplate Models, ShippingCache & AreaSearchCache Prisma Models, StoreSetting, BankAccount & Banner Prisma Models, User & Address Prisma Models, PaymentAdapter (ManualTransferAdapter & MidtransAdapter), ShippingAdapter (RajaOngkirV2Adapter + DB Caching) (+16 more)

### Community 5 - "postgres"
Cohesion: 0.11
Nodes (18): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries, test, timeout, container_name (+10 more)

### Community 6 - "errors.ts"
Cohesion: 0.09
Nodes (31): FAKE_BYTES, JPEG_BYTES, PNG_BYTES, WEBP_BYTES, AllowedImageMimeType, buildStorageObjectKey(), detectImageMimeFromBytes(), isAllowedImageMimeType() (+23 more)

### Community 7 - "CatalogView.tsx"
Cohesion: 0.21
Nodes (13): CatalogFilters(), CatalogView(), NAV_LINKS, Navbar(), SheetContent, SheetContentProps, SheetDescription(), SheetHeader() (+5 more)

### Community 8 - "Module Group 8: tsconfig.json"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 9 - "Module Group 9: dependencies"
Cohesion: 0.10
Nodes (21): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, lucide-react@^0.511.0, next@^15.3.3, next-auth@^5.0.0-beta.32, @prisma/client@^6.9.0, @radix-ui/react-dialog@^1.1.14 (+13 more)

### Community 10 - "Design System UI Primitives (2)"
Cohesion: 0.17
Nodes (14): CatalogLoading(), CatalogGridFallback(), CatalogPage(), CatalogPageProps, dynamic, metadata, ProductDetailLoading(), ProductCardSkeleton() (+6 more)

### Community 11 - "Backend Skills: Auth, Schema & Adapters"
Cohesion: 0.16
Nodes (18): Auth.js v5 Authentication, CRON_SECRET Timing-Safe Protection, Skill: Auth, External Storage & Security, Public Track Order (/lacak) Anti-Enumeration, Centralized Server Guards (requireAdmin / requireAuth), External Media StorageProvider (Cloudinary / R2), Server-Side Upload Validation, Adapter Clean Architecture Boundary (+10 more)

### Community 12 - "package.json"
Cohesion: 0.09
Nodes (31): devDependencies, eslint@^9.28.0, eslint-config-next@^15.3.3, jsdom@^26.1.0, prisma@^6.9.0, tailwindcss@^4.1.8, @tailwindcss/postcss@^4.1.8, @testing-library/jest-dom@^6.6.3 (+23 more)

### Community 13 - "Module Group 13: eslint.config.mjs"
Cohesion: 0.17
Nodes (8): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3.3.1, @vitejs/plugin-react@^4.5.2, @eslint/eslintrc, @vitejs/plugin-react

### Community 14 - "http.ts"
Cohesion: 0.11
Nodes (23): dynamic, GET(), runtime, { expireStaleOrdersMock }, POST(), runtime, GET(), runtime (+15 more)

### Community 15 - "recent-orders-store.ts"
Cohesion: 0.12
Nodes (25): createOrderAction(), CartDrawer(), CheckoutClient(), handleSubmit(), BASE_CONTEXT, { pushMock, createOrderActionMock, useShippingRatesMock }, AddCartItemInput, CartItem (+17 more)

### Community 16 - "Module Group 16: scripts"
Cohesion: 0.12
Nodes (16): scripts, build, db:down, db:generate, db:push, db:seed, db:setup, db:studio (+8 more)

### Community 22 - "lib/auth.ts"
Cohesion: 0.22
Nodes (10): next-auth, dynamic, ProtectedAdminLayout(), runtime, authConfig, handlers, providers, requireAdmin() (+2 more)

### Community 23 - "errors.ts"
Cohesion: 0.18
Nodes (11): ALLOWED_ORDER_TRANSITIONS, assertCanTransitionOrderStatus(), canTransitionOrderStatus(), DomainError, GENERIC_SYSTEM_ERROR_MESSAGE, InsufficientStockError, InvalidOrderTransitionError, InvalidSignatureError (+3 more)

### Community 24 - "auth-actions.ts"
Cohesion: 0.08
Nodes (31): AuthActionState, loginAdminAction(), loginCustomerGoogleAction(), signOutToAdminLoginAction(), signOutToHomeAction(), AdminLoginPage(), AdminLoginPageProps, dynamic (+23 more)

### Community 25 - "upload-service.ts"
Cohesion: 0.22
Nodes (9): POST(), runtime, executeUploadMock, requiresAdminForUploadFolder(), expireStaleOrders(), VALID_PNG, createUploadService(), executeUpload() (+1 more)

### Community 26 - "zod"
Cohesion: 0.21
Nodes (9): zod@^3.25.56, zod, UPLOAD_FOLDERS, AdminLoginInput, adminLoginSchema, uploadFolderSchema, UploadMetadataInput, uploadMetadataSchema (+1 more)

### Community 27 - "app/layout.tsx"
Cohesion: 0.29
Nodes (4): inter, metadata, plusJakartaSans, viewport

### Community 28 - "constants.ts"
Cohesion: 0.23
Nodes (9): ALLOWED_UPLOAD_SET, AgeGroupId, CATALOG_SORT_OPTIONS, ORDER_STATUSES, PAYMENT_STATUS_LABELS, PAYMENT_STATUSES, PRICE_RANGE_PRESETS, STORE_DEFAULTS (+1 more)

### Community 29 - "formatIDR"
Cohesion: 0.30
Nodes (11): notifyAdmin(), formatAdminEmailContent(), ResendEmailOptions, sendResendAdminNotification(), formatTelegramAdminMessage(), sendTelegramAdminNotification(), TelegramNotificationOptions, BASE_PAYLOAD (+3 more)

### Community 31 - "midtrans.ts"
Cohesion: 0.16
Nodes (17): getPaymentProvider(), buildPaymentConfirmWhatsAppUrl(), ManualTransferAdapter, asNonEmptyString(), classifyMidtransTransactionStatus(), MidtransAdapter, MidtransAdapterConfig, MidtransEnvironment (+9 more)

### Community 32 - "CheckoutClient.tsx"
Cohesion: 0.31
Nodes (9): lucide-react, react, CheckoutClientProps, ShippingAreaCombobox(), Input, InputProps, useShippingAreaSearch(), useShippingRates() (+1 more)

### Community 33 - "order-service.ts"
Cohesion: 0.13
Nodes (15): OrderActionResult, submitPaymentProofAction(), dynamic, OrderPaymentPage(), OrderPaymentPageProps, OrderPaymentClient(), handleUploadProof(), computeCountdown() (+7 more)

### Community 34 - "checkout-service.ts"
Cohesion: 0.31
Nodes (7): buildWhatsAppUrl(), normalizeIndonesianPhone(), calculateOrderTotals(), pickAvailableUniqueCode(), CheckoutActor, createCheckoutService(), CreatedOrderResultDTO

### Community 35 - "shipping-service.ts"
Cohesion: 0.08
Nodes (29): ShippingAreaComboboxProps, ApiEnvelope, getShippingProvider(), asString(), buildAreaLabel(), normalizeRajaOngkirAreas(), normalizeRajaOngkirRates(), RajaOngkirV2Adapter (+21 more)

### Community 36 - "Button"
Cohesion: 0.24
Nodes (9): class-variance-authority, AdminHomePage(), dynamic, metadata, OrderNotFoundPage(), ProductNotFound(), Button, ButtonProps (+1 more)

### Community 37 - "ProductGallery.tsx"
Cohesion: 0.31
Nodes (10): ProductGallery(), ProductGalleryProps, SizeChartModal(), SizeChartModalProps, DialogContent, DialogDescription(), DialogHeader(), DialogOverlay (+2 more)

### Community 38 - "next"
Cohesion: 0.12
Nodes (27): nextConfig, next, trackOrderAction(), AdminOrdersPage(), dynamic, metadata, metadata, TrackOrderPage() (+19 more)

### Community 39 - "ValidationError"
Cohesion: 0.13
Nodes (24): AccountActionResult, deleteAddressAction(), saveAddressAction(), setDefaultAddressAction(), AccountPage(), dynamic, metadata, CustomerAddressBook() (+16 more)

### Community 40 - "orderRepository"
Cohesion: 0.15
Nodes (10): ExpireStaleOrdersOptions, ExpireStaleOrdersResult, orderRepository, AccountServiceDeps, createAccountService(), AdminOrderServiceDeps, createAdminOrderService(), CheckoutServiceDeps (+2 more)

### Community 41 - "PrismaOrderRepository"
Cohesion: 0.10
Nodes (16): CustomerOrderHistoryProps, PaymentStatus, AuthoritativeVariantRecord, CreateOrderAtomicInput, CreateOrderItemSnapshotInput, isUniqueConstraintError(), mapOrderToDetail(), ORDER_DETAIL_INCLUDE (+8 more)

### Community 42 - "checkout-actions.ts"
Cohesion: 0.23
Nodes (11): ActionResult, POST(), runtime, CheckoutPage(), dynamic, metadata, auth, getCheckoutService() (+3 more)

### Community 43 - "(storefront)/layout.tsx"
Cohesion: 0.43
Nodes (5): dynamic, StorefrontLayout(), AnnouncementBar(), AnnouncementBarProps, Footer()

### Community 44 - "(storefront)/page.tsx"
Cohesion: 0.29
Nodes (8): CATEGORY_PREVIEW_IMAGES, dynamic, HomePage(), AudienceSwitcher(), AudienceSwitcherProps, HeroBanner(), AGE_SHORTCUTS, AUDIENCES

### Community 45 - "expire.ts"
Cohesion: 0.10
Nodes (14): @prisma/client, OrderStatus, globalForPrisma, prisma, createOrderExpiryService(), defaultOrderExpiryService, OrderExpiryStore, PrismaOrderExpiryStore (+6 more)

### Community 46 - "order-service.ts"
Cohesion: 0.12
Nodes (19): OrderPaymentClientProps, { submitPaymentProofActionMock }, BankAccountSnapshot, DEFAULT_ACTIVE_COURIERS, OrderDetailRecord, OrderItemDTO, OrderPaymentDTO, FALLBACK_SETTINGS (+11 more)

### Community 48 - "addressRepository"
Cohesion: 0.17
Nodes (4): ADDRESS_SELECT, addressRepository, PrismaAddressRepository, SaveAddressRecordInput

## Knowledge Gaps
- **16 isolated node(s):** `{ GET, POST }`, `Public Track Order (/lacak) Anti-Enumeration`, `Adapter Clean Architecture Boundary`, `Idempotent Prisma Seed Script`, `IDR Integer Currency Formatting & id-ID Locale` (+11 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 301 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `Storefront UI Components (2)` to `domain/types.ts`, `errors.ts`, `Design System UI Primitives (2)`, `package.json`, `Module Group 13: eslint.config.mjs`, `http.ts`, `recent-orders-store.ts`, `errors.ts`, `auth-actions.ts`, `upload-service.ts`, `zod`, `constants.ts`, `formatIDR`, `midtrans.ts`, `order-service.ts`, `checkout-service.ts`, `shipping-service.ts`, `next`, `orderRepository`, `PrismaOrderRepository`, `(storefront)/page.tsx`, `expire.ts`, `order-service.ts`?**
  _High betweenness centrality (0.122) - this node is a cross-community bridge._
- **What connects `{ GET, POST }`, `Public Track Order (/lacak) Anti-Enumeration`, `Adapter Clean Architecture Boundary` to the rest of the system?**
  _16 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `domain/types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06564287865100873 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `domain/types.ts`, `ProductDetailClient.tsx`, `CatalogView.tsx`, `Module Group 9: dependencies`, `Design System UI Primitives (2)`, `package.json`, `http.ts`, `recent-orders-store.ts`, `lib/auth.ts`, `auth-actions.ts`, `app/layout.tsx`, `constants.ts`, `CheckoutClient.tsx`, `order-service.ts`, `Button`, `ProductGallery.tsx`, `ValidationError`, `checkout-actions.ts`, `(storefront)/page.tsx`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `Workflows, Lessons & Verification Gates` be split into smaller, more focused modules?**
  _Cohesion score 0.06285714285714286 - nodes in this community are weakly interconnected._
- **Why does `Button` connect `Button` to `CheckoutClient.tsx`, `ProductDetailClient.tsx`, `order-service.ts`, `next`, `CatalogView.tsx`, `ValidationError`, `(storefront)/page.tsx`, `recent-orders-store.ts`, `lib/auth.ts`, `auth-actions.ts`, `constants.ts`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `Storefront UI Components (2)` be split into smaller, more focused modules?**
  _Cohesion score 0.10077519379844961 - nodes in this community are weakly interconnected._