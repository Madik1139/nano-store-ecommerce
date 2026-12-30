---
trigger: glob
globs: "src/app/**/*.tsx, src/components/**/*.tsx, src/**/*.css, tailwind.config.*"
description: Enforce NANO STORE Sky Blue & Blossom Pink design tokens, mobile-first responsive authoring, boutique fashion UI/UX quality (anti-AI-slop), 3:4 photography, and typography rules.
---

# Rule 02: Design System, Mobile-First & Professional UI/UX (Anti-AI-Slop)

Strictly adhere to `docs/DESIGN_SYSTEM.md`:

1. **Color Discipline (60-30-10):**
   - Canvas: `#F8FBFF` (`--bg-canvas`), Surfaces/Cards: `#FFFFFF` (`--bg-surface`).
   - Primary Sky Blue: `#38BDF8` (decorative/hero/active), Primary CTA: `#0284C7` (hover `#0369A1`), Soft Sky: `#E0F2FE`.
   - Accent Pink: `#F472B6` / `#EC4899` (badges, cart count, wishlist/highlights), Blush Tint: `#FCE7F3`.
   - Micro Sunny Yellow `#FBBF24` strictly `<5%` (ratings / Best Seller accents).
   - Text: `#0F172A` (primary) and `#64748B` (secondary); Borders: `#E2E8F0`.
   - Never introduce pure `#000000` text, muddy dark themes, or neon clashing backgrounds that distort clothing photography.

2. **Mobile-First & Responsive Authoring (Mandatory):**
   - Always author Tailwind styles **mobile-first** (base styles target `375px`, then progressively enhance with `sm:`, `md:`, `lg:`, `xl:`).
   - Guarantee **zero horizontal overflow** at `375px`, `768px`, and `1280px`.
   - Catalog grid MUST be `grid-cols-2 md:grid-cols-3 lg:grid-cols-4`.
   - Mobile (`< 768px`): Catalog filters MUST open in a **Bottom Sheet**; Product Detail Page MUST include a **Sticky Bottom Bar** (`pb-safe`) for Add to Cart / Buy Now.
   - All interactive controls (size pills, color swatches, quantity steppers, nav icons, buttons) MUST have a minimum touch target of `44px`.

3. **Professional Fashion E-Commerce Craft (Anti-AI-Slop Standard):**
   - **Photography-First Hierarchy:** Let 3:4 garment imagery (`aspect-[3/4]` + `object-cover`) be the visual hero. Keep overlays minimal, legible, and restrained.
   - **Zero AI-Slop Aesthetics:**
     - **NEVER** use generic SaaS purple/cyan/rainbow gradients, heavy glassmorphism blur stacks, glowing neon shadows, decorative floating blobs, or random emojis in headings/buttons/badges.
     - **NEVER** pad pages with filler bento grids, fake testimonials with generic avatars, meaningless trust-stat counters, or repetitive identical icon-in-circle marketing cards.
     - **NEVER** clutter product cards with excessive borders, nested boxes, or competing CTAs.
   - **Refined Visual Rhythm & Micro-Interactions:**
     - Use generous whitespace, consistent spacing scale, hairline `#E2E8F0` borders, soft natural shadows only on hover/popovers, and crisp typographic contrast.
     - Use consistent `lucide-react` stroke weights (`1.75`–`2`) and purposeful micro-interactions (smooth hover image crossfade, drawer/sheet transitions, crisp active ring states).
   - **Complete UI States:** Always build polished loading skeletons (`aspect-[3/4]` shimmer matching real layout), helpful Indonesian empty states with clear recovery CTAs, inline validation states, and clear out-of-stock treatments.

4. **Typography & Numbers:**
   - Headings: `Plus Jakarta Sans`. Body, UI, Prices, Size Charts: `Inter`.
   - Apply `tabular-nums` on **every** price, discount price, order code, countdown timer, stock counter, and Size Chart measurement.
