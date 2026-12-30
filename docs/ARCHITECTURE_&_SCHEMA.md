# ARCHITECTURE & DATABASE SCHEMA — NANO STORE

## 1. Tech Stack & Hosting Strategy
- **Framework:** Next.js (App Router) + TypeScript (Strict Mode) + `sharp` (untuk optimasi gambar portabel di Vercel maupun VPS)
- **Styling & UI:** Tailwind CSS + shadcn/ui + Lucide Icons
- **Database & ORM:** PostgreSQL + Prisma ORM
  - *Development:* PostgreSQL Lokal / Docker atau Neon Branch
  - *Produksi Awal:* **Neon PostgreSQL (Free tier)** via Vercel Storage (auto-suspend & instant wake tanpa manual pause 7 hari)
  - *Upgrade Masa Depan:* **Self-Hosted PostgreSQL di VPS Linux** (cukup migrasi via `pg_dump` / `pg_restore` & ganti `DATABASE_URL`)
- **Auth:** Auth.js (NextAuth v5) — Credentials (Admin) + Google OAuth (Customer Opsional)
- **State Management:** Zustand (Client Cart persisted to `localStorage`) + Server Actions / Route Handlers
- **Media Storage (Wajib Eksternal):** **Cloudinary** (auto WebP/AVIF) atau **Cloudflare R2** — wajib karena filesystem Vercel bersifat *read-only*, dan sekaligus membuat migrasi ke VPS nanti bebas pemindahan file.
- **Validation:** Zod (shared schema antara form client & server)
- **Auto-Expire Order Strategy (Vercel Hobby Safe):**
  - **Primary (Real-Time):** *Lazy Expiry Check* — helper `expireStaleOrders()` dijalankan pada query kritis (halaman detail produk, sebelum validasi stok di `createOrder`, halaman `/pesanan/[code]`, dan `/admin/pesanan`) untuk langsung membatalkan order lewat `expiresAt` dan mengembalikan stoknya secara atomik.
  - **Scheduled (Background):** Endpoint `GET /api/cron/expire-orders` (dilindungi `Authorization: Bearer ${CRON_SECRET}`) dipanggil setiap 15 menit oleh **cron-job.org (gratis)** selama di Vercel Hobby, plus **Vercel Cron 1x/hari** (`0 20 * * *` UTC / 03:00 WIB di `vercel.json`) sebagai cadangan. Saat pindah ke VPS, cukup pindahkan jadwal 15 menit ke Linux `crontab`.

## 2. Folder Structure (Clean Architecture — UI vs Business Logic)
Arsitektur mengikuti alur dependensi satu arah:
`UI / Components` -> `Entrypoints (Server Pages / Actions / Route Handlers)` -> `Domain & Services` -> `Repositories & External Adapters`

```text
src/
├── app/
│   ├── (storefront)/
│   │   ├── layout.tsx                # Navbar, Announcement Bar, Footer, CartDrawer
│   │   ├── page.tsx                  # Homepage (panggil service, tanpa prisma.* langsung)
│   │   ├── katalog/page.tsx          # Catalog + Filter + Sort
│   │   ├── produk/[slug]/page.tsx    # Product Detail
│   │   ├── checkout/page.tsx         # Checkout (Guest + Optional Member)
│   │   ├── pesanan/[code]/page.tsx   # Payment Instruction & Upload Proof
│   │   ├── lacak/page.tsx            # Public Track Order
│   │   └── akun/page.tsx             # Optional Customer Account
│   ├── admin/
│   │   ├── layout.tsx                # Admin Sidebar + Auth Guard
│   │   ├── page.tsx                  # Dashboard Summary & Low Stock Alert
│   │   ├── produk/                   # Product Manager & Quick Stock Edit
│   │   ├── pesanan/                  # Order Verification & Print Label
│   │   ├── konten/                   # Banners, Categories, Size Chart Templates
│   │   └── pengaturan/               # Bank, Shipping, Payment, Store Config
│   └── api/                          # Thin Route Handlers (auth + Zod + call service)
│       ├── auth/[...nextauth]/route.ts
│       ├── shipping/search/route.ts  # Search subdistrict (cached)
│       ├── shipping/rates/route.ts   # Calculate rates (cached)
│       ├── webhooks/midtrans/route.ts # Ready-to-use Midtrans webhook (SHA-512)
│       ├── upload/route.ts           # Upload media & payment proof to Cloudinary/R2
│       └── cron/expire-orders/route.ts # Protected by CRON_SECRET
├── actions/                          # Thin Server Actions (auth + Zod + call service + revalidate)
├── components/
│   ├── ui/                           # shadcn/ui primitives (cek & reuse sebelum buat baru)
│   ├── storefront/                   # Navbar, ProductCard, CartDrawer, SizeChartModal, FilterSheet
│   └── admin/                        # AdminSidebar, VerifyPaymentModal, StockQuickEdit, PrintLabel
├── hooks/                            # Reusable client UI hooks (filter state, countdown, checkout UI)
├── lib/
│   ├── db.ts                         # Prisma Client singleton
│   ├── auth.ts                       # Auth.js config & session helpers
│   ├── constants.ts                  # Typed constants (order statuses, TTL, upload limits, defaults)
│   ├── errors.ts                     # Typed DomainError classes (InsufficientStockError, etc.)
│   ├── format.ts                     # IDR formatter, date formatter, order number generator
│   ├── validations/                  # Shared Zod schemas (client & server)
│   ├── domain/                       # Pure business logic (pricing, weight, unique code, state machine)
│   ├── services/                     # Use cases (product, checkout, order, inventory, admin-order)
│   ├── repositories/                 # Prisma data access layer & DTO mappers
│   ├── orders/
│   │   └── expire.ts                 # Reusable idempotent lazy & batch expiry service
│   ├── storage/
│   │   └── index.ts                  # External upload adapter (Cloudinary / R2)
│   ├── adapters/
│   │   ├── payment/
│   │   │   ├── types.ts              # PaymentProvider interface
│   │   │   ├── index.ts              # Factory selecting Manual vs Midtrans
│   │   │   ├── manual.ts             # ManualTransferAdapter (Active)
│   │   │   └── midtrans.ts           # MidtransAdapter (Ready Slot)
│   │   └── shipping/
│   │       ├── types.ts              # ShippingProvider interface
│   │       ├── index.ts              # Factory selecting active provider
│   │       └── rajaongkir.ts         # RajaOngkirV2Adapter + DB Caching
│   └── notifications/                # Email (Resend) & Telegram Bot notifier
└── store/
    └── cart-store.ts                 # Zustand cart state (localStorage persisted)
```

## 3. Core Database Schema (Prisma Models)
- **User:** `id`, `name`, `email` (unique), `phone`, `role` (`CUSTOMER` | `ADMIN`), `passwordHash` (nullable untuk Google user), `createdAt`, `addresses[]`, `orders[]`
- **Address:** `id`, `userId`, `label`, `recipientName`, `phone`, `addressLine`, `subdistrictId`, `destinationLabel`, `postalCode`, `isDefault`
- **Category:** `id`, `name`, `slug` (unique), `audience` (`KIDS_GIRL` | `WOMEN_ADULT`), `sortOrder`, `isActive`
- **SizeChartTemplate:** `id`, `name`, `audience`, `headersJson`, `rowsJson`
- **Product:** `id`, `name`, `slug` (unique), `description`, `material`, `careInstructions`, `audience` (`KIDS_GIRL` | `WOMEN_ADULT`), `categoryId`, `basePrice`, `compareAtPrice`, `weightGram` (default 250), `sizeChartJson`, `isFeatured`, `isNewArrival`, `isActive`, `createdAt`, `updatedAt`
- **ProductVariant:** `id`, `productId`, `sku` (unique), `colorName`, `colorHex`, `sizeLabel`, `ageLabel` (nullable untuk dewasa), `priceOverride`, `stock` (Int, `>= 0`), `isActive`
- **ProductImage:** `id`, `productId`, `url`, `colorName` (nullable), `isPrimary`, `sortOrder`
- **Order:** `id`, `orderNumber` (unique, e.g. `NS-20261230-001`), `userId` (nullable), `status`, `customerName`, `customerPhone`, `customerEmail`, `shippingAddress`, `destinationSubdistrictId`, `destinationLabel`, `courierCode`, `courierService`, `shippingCost`, `subtotal`, `uniqueCode` (Int, `0` jika Midtrans), `totalAmount`, `trackingNumber`, `notes`, `expiresAt`, `stockRestoredAt` (nullable, untuk idempotency pengembalian stok), `createdAt`, `updatedAt`
- **OrderItem:** `id`, `orderId`, `variantId`, `productNameSnapshot`, `variantLabelSnapshot`, `priceSnapshot`, `weightGramSnapshot`, `quantity`, `imageUrlSnapshot`
- **Payment:** `id`, `orderId` (unique), `provider` (`MANUAL` | `MIDTRANS`), `channel`, `amount`, `status` (`PENDING` | `WAITING_VERIFICATION` | `PAID` | `REJECTED` | `EXPIRED`), `bankAccountSnapshot`, `proofImageUrl`, `rejectionReason`, `externalId`, `snapToken`, `rawWebhookPayload`, `verifiedByUserId`, `paidAt`, `updatedAt`
- **ShippingCache:** `id`, `cacheKey` (unique: `origin:dest:weight:couriers`), `ratesJson`, `expiresAt` (TTL 24 jam)
- **AreaSearchCache:** `id`, `queryKey` (unique, normalized lowercase), `resultsJson`, `expiresAt` (TTL 7 hari)
- **StoreSetting:** `id` (singleton `"default"`), `storeName`, `announcementText`, `whatsappNumber`, `shopeeUrl`, `tiktokUrl`, `originSubdistrictId`, `originLabel`, `activeCouriersJson`, `manualTransferEnabled`, `midtransEnabled`, `midtransMode` (`SANDBOX` | `PRODUCTION`), `paymentExpiryHours` (default 6), `uniqueCodeEnabled` (default true), `returnPolicyText`, `telegramChatId`, `notificationEmail`
- **BankAccount:** `id`, `bankName`, `accountNumber`, `accountHolder`, `isActive`, `sortOrder`
- **Banner:** `id`, `title`, `subtitle`, `ctaText`, `ctaUrl`, `desktopImageUrl`, `mobileImageUrl`, `sortOrder`, `isActive`

## 4. Critical Engineering Invariants
1. **Server-Authoritative Totals:** Harga produk, subtotal, berat total, ongkir (dari cache/RajaOngkir), dan kode unik **wajib dihitung ulang di server** saat `createOrder`. Jangan pernah percaya nilai harga dari client.
2. **Atomic Stock Deduction:** Sebelum deduksi, panggil `expireStaleOrders()` untuk varian terkait agar stok pesanan kadaluarsa segera tersedia. Lalu gunakan `prisma.$transaction` dengan conditional update `updateMany({ where: { id: variantId, stock: { gte: qty } }, data: { stock: { decrement: qty } } })`. Jika `count !== 1`, rollback seluruh transaksi.
3. **Idempotent Stock Restoration:** Saat order berubah menjadi `EXPIRED` atau `CANCELLED`, kunci baris order dengan `where: { id, status: { in: ["PENDING_PAYMENT", "WAITING_VERIFICATION"] }, stockRestoredAt: null }` di dalam transaksi, kembalikan stok seluruh `orderItems`, lalu set `stockRestoredAt = new Date()`.
4. **Payment Adapter Contract:**
   - `createPayment(order)` -> mengembalikan instruksi rekening + uniqueCode (Manual) atau `snapToken` + `redirectUrl` (Midtrans).
   - `handleWebhook(payload)` -> memverifikasi `SHA-512(order_id + status_code + gross_amount + serverKey)` menggunakan `crypto.timingSafeEqual` untuk Midtrans sebelum memutasi status order.
5. **Shipping Caching:** Route `/api/shipping/search` dan `/api/shipping/rates` wajib mengecek DB cache (`AreaSearchCache` / `ShippingCache`) sebelum memanggil API RajaOngkir V2 agar kuota Starter gratis tetap hemat.

## 5. Portability & VPS Upgrade Readiness (Zero Vendor Lock-In)
Agar migrasi dari **Vercel Hobby + Neon** ke **Self-Hosted VPS** di masa depan berlangsung mulus tanpa ubah kode:
1. **No Vercel-Only Packages:** Dilarang menggunakan `@vercel/blob`, `@vercel/kv`, `@vercel/postgres`, atau fitur Edge-only untuk route database/payment.
2. **Next.js Standalone Ready:** Pastikan `next.config.ts` siap mengaktifkan `output: "standalone"` (misal via env `BUILD_STANDALONE=true`) dan pasang package `sharp` agar optimasi `next/image` bekerja optimal di VPS.
3. **Custom Domain Sejak Go-Live:** Memakai custom domain (`nanostore.id` / `.com`) sejak awal membuat Google OAuth Redirect URI dan Midtrans Webhook URL tidak berubah saat DNS A-Record dialihkan ke IP VPS.
4. **VPS Production Security Baseline (Saat Upgrade Nanti):**
   - Deploy via **Coolify / Dokploy** (Docker auto-deploy) atau **Nginx/Caddy + PM2 + PostgreSQL**.
   - **UFW Firewall:** Hanya buka port `80`, `443`, dan SSH (key-only); **jangan pernah buka port `5432` PostgreSQL ke publik**.
   - **Cron Migration:** Pindahkan jadwal 15 menit `/api/cron/expire-orders` ke Linux `crontab`.
   - **Daily Automated DB Backup:** Pasang cron `pg_dump` terkompresi yang diunggah otomatis ke bucket eksternal (misal Cloudflare R2).
