---
name: ecommerce-ui-builder
description: Build NANO STORE storefront and admin UI components strictly aligned with the Sky Blue & Blossom Pink design system, 3:4 photography, tabular-nums pricing, and mobile-first ergonomics.
---

# Skill: NANO STORE E-Commerce UI Builder

Use this skill whenever creating or updating UI pages or components under `src/app/` or `src/components/`.

## Pre-Flight Checklist
1. **Check existing components first:** Inspect `src/components/ui/`, `src/components/storefront/`, `src/components/admin/`, and `src/hooks/` before creating anything new. If a matching component already exists, reuse or cleanly extend it; only create a new one if none exists.
2. Read `docs/DESIGN_SYSTEM.md` and `.agents/rules/02-design-system-and-ui.md` for exact hex tokens, font scales, mobile-first spacing, and anti-AI-slop craft standards.
3. Confirm whether the component should be a Server Component (default) or a `'use client'` leaf component, and ensure zero `prisma.*` queries or business rule calculations live inside UI components.
4. Author **mobile-first** (`375px` base -> `sm:` -> `md:` -> `lg:`) with zero horizontal overflow and `>= 44px` touch targets.
5. Verify Indonesian UI copy and preserve natural e-commerce terms (*Size Chart, New Arrival, Best Seller, Track Order, Cart, Checkout*).

## Professional Boutique Craft (Anti-AI-Slop Checklist)
- **Editorial Fashion Aesthetic:** Let `aspect-[3/4]` clothing photography breathe on clean `#F8FBFF` canvas and crisp `#FFFFFF` cards (`border-[#E2E8F0]`).
- **Strict Prohibitions:** Never add generic SaaS purple/neon gradients, heavy glassmorphism blur stacks, glowing colored drop-shadows, random emojis in headings/buttons/badges, decorative floating blobs, filler icon-in-circle bento grids, or fake testimonials.
- **Visual Restraint:** Subtle hover elevation/image crossfade, disciplined border radius (`rounded-xl` / `rounded-2xl`), clean typographic hierarchy (`Plus Jakarta Sans` headings + `Inter` `tabular-nums` prices/sizes), and consistent `lucide-react` stroke weight.
- **Mandatory Component Tests:** Every new or updated interactive component MUST include or update a unit test (`*.test.tsx` via Vitest + Testing Library) and pass `npm test`.

## Key Component Patterns

### 1. ProductCard (`src/components/storefront/ProductCard.tsx`)
- Container: `bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden transition hover:shadow-md`
- Image wrapper: `relative aspect-[3/4] bg-[#F8FBFF] overflow-hidden`
  - Primary image + optional secondary image shown on desktop hover (`group-hover:opacity-100`).
  - Top-left micro badges (`rounded-full text-[11px] font-semibold px-2.5 py-0.5`):
    - Diskon: `bg-[#EC4899] text-white`
    - New: `bg-[#E0F2FE] text-[#0284C7]`
    - Best Seller: `bg-[#FEF3C7] text-[#B45309]`
- Content:
  - Title: `font-heading font-semibold text-sm sm:text-base text-[#0F172A] line-clamp-2`
  - Price: `font-sans font-semibold tabular-nums text-[#0F172A]` + strikethrough `compareAtPrice` in `#64748B`
  - Color swatches: up to 4 circular `14px` dots with subtle border + `+N` indicator.

### 2. Product Detail Variant Selector & Sticky Bar
- Group variants cleanly by **Warna** (circular swatch with active Sky Blue ring `#0284C7` and color name label) and **Ukuran & Usia** (pill buttons min height `44px`, e.g. `M · 7–8 Thn`).
- Selecting a color automatically switches the active photo in the gallery to the first image matching `colorName` (falling back to primary image).
- Out-of-stock combinations appear muted with line-through and `disabled`.
- Provide a prominent **Lihat Size Chart** button right next to the size label opening `SizeChartModal` (with `tabular-nums` table for LD, PB, LP, estimasi tinggi/berat badan).
- Mobile (`md:hidden`): render a fixed bottom bar (`pb-safe`) with **+ Cart** (outline Sky Blue) and **Beli Sekarang** (solid `#0284C7`).

### 3. Catalog Filter UX
- Desktop (`lg:block`): sticky left sidebar (`w-64`).
- Mobile (`lg:hidden`): compact top action bar with **Filter** button opening a slide-up **Bottom Sheet** (`shadcn/ui Sheet` `side="bottom"`) + **Urutkan** selector.

### 4. Checkout Policy Box
- Render a clear soft-amber/pink info card directly above the submit button stating NANO STORE's policy (*"Harap cek kembali ukuran, warna, dan alamat pengiriman sebelum menekan Buat Pesanan karena pesanan tidak dapat dibatalkan setelah dibuat"*) paired with a required confirmation checkbox.

### 5. Admin CMS UI Patterns (Phase 4)
- **AdminSidebar (`src/components/admin/AdminSidebar.tsx`):** Clean white surface with subtle `#E2E8F0` border, active Sky Blue pill (`bg-[#E0F2FE] text-[#0284C7]`), responsive drawer on mobile.
- **Quick Stock Edit (`src/components/admin/StockQuickEdit.tsx`):** Inline numeric input + `-`/`+` `44px` buttons with optimistic/pending state, `tabular-nums`, and Low Stock highlight (`stock <= 3` in soft amber/pink badge). Delegates mutation to thin Server Action in `src/actions/admin-inventory.ts`.
- **Order Status Badges (`src/components/ui/order-status-badge.tsx`):** Single reusable badge component shared across Admin Orders, Customer `/akun`, and `/lacak` (never duplicate status color maps across pages).
- **VerifyPaymentModal (`src/components/admin/VerifyPaymentModal.tsx`):** High-res zoomable payment proof preview, `tabular-nums` comparison of transfer amount + unique code, explicit Approve / Reject (with required rejection reason).
- **Print Label A6 (`src/components/admin/PrintLabel.tsx`):** Dedicated `@media print` stylesheet (`105mm x 148mm` A6 layout) showing NANO STORE sender info, recipient name/phone/address, courier service, order code, and compact item summary (size/color/qty).

### 6. Loading, Empty & Accessibility Baselines
- Every async list/grid MUST ship a matching `Skeleton` (`aspect-[3/4]` cards for catalog, table rows for admin).
- Every empty filter/cart/order state MUST show a friendly Indonesian message + clear primary CTA.
- All icon-only buttons require `aria-label`; color swatches require visible label or `aria-label` with color name; interactive controls maintain `>= 44px` touch target on mobile.
