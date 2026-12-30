# IMPLEMENTATION PLAN — NANO STORE (PHASED FOR ANTIGRAVITY)

Kerjakan **satu fase** sampai tuntas, lolos `npx tsc --noEmit` & `npm run build`, dan disetujui user sebelum lanjut ke fase berikutnya.

## Phase 1: Project Foundation, Design System & Storefront UI (Mock Data)
- Init Next.js (App Router) + TypeScript strict + Tailwind CSS + shadcn/ui + Lucide Icons + `sharp`.
- Siapkan `next.config.ts` dengan `images.remotePatterns` (Cloudinary/R2) dan dukungan opsional `output: process.env.BUILD_STANDALONE === "true" ? "standalone" : undefined`.
- Konfigurasi Google Fonts (`Plus Jakarta Sans` & `Inter`) dan seluruh CSS Variables / Tailwind tokens dari `docs/DESIGN_SYSTEM.md`.
- Bangun Layout Shell: Announcement Bar, Responsive Navbar (logo `public/logo.png`, search bar, Cart trigger + badge pink, link Lacak & Akun), Footer (tautan Shopee `shopee.co.id/storenano`, TikTok, WA, Kebijakan Retur), dan Slide-over Cart Drawer (Zustand).
- Bangun seluruh halaman Storefront dengan *mock data* realistis pakaian anak perempuan 5–12 tahun:
  - Homepage (`/`) — Hero banner, Pintasan Usia (`5–6`, `7–8`, `9–10`, `11–12 Thn`), Kategori, New Arrival, Best Seller, slot tersembunyi segmen Dewasa.
  - Katalog (`/katalog`) — Search, Multi-Filter (Sidebar desktop & Bottom Sheet mobile), Sorting, Grid 2/3/4 kolom.
  - Product Detail (`/produk/[slug]`) — Galeri 3:4 ganti sesuai warna, pemilih Warna & Ukuran/Usia + stok, Modal Size Chart, Sticky Mobile CTA Bar.
- **Checkpoint 1:** Verifikasi responsivitas mobile (375px) & desktop (1280px), warna, tipografi `tabular-nums`, serta lolos `npm run build`.

## Phase 2: Database, Auth, & Dynamic Catalog
- Setup Prisma + PostgreSQL (Neon / Lokal) sesuai `docs/ARCHITECTURE_&_SCHEMA.md` (dukung `DATABASE_URL` + `DIRECT_URL` standar).
- Buat `prisma/seed.ts` (Admin default, kategori anak, 2 template Size Chart, 6–8 contoh produk dengan varian warna/ukuran, rekening bank contoh, banner contoh, dan StoreSetting default).
- Setup Auth.js v5: Credentials login untuk `/admin` (+ proteksi server-side `/admin/:path*`), serta Google OAuth opsional untuk `/akun`.
- Hubungkan Homepage, Katalog, dan Product Detail dari mock data ke query Prisma asli (Server Components + revalidation).
- Implementasi endpoint `/api/upload` menuju **Cloudinary atau Cloudflare R2** (dilarang menulis ke filesystem lokal) dengan validasi MIME & batas ukuran `<= 5MB`.
- **Checkpoint 2:** Verifikasi seed berjalan mulus, proteksi `/admin` bekerja, upload media eksternal berfungsi, dan katalog ter-render dari PostgreSQL.

## Phase 3: Checkout, RajaOngkir V2, Payment Adapter & Track Order
- Implementasi `RajaOngkirV2Adapter` + DB caching (`AreaSearchCache`, `ShippingCache`) pada `/api/shipping/search` dan `/api/shipping/rates`.
- Implementasi `src/lib/orders/expire.ts` (`expireStaleOrders` idempotent) dan integrasikan sebagai **Lazy Expiry Check** di PDP, `createOrder`, `/pesanan/[code]`, dan `/admin/pesanan`.
- Bangun halaman `/checkout` (Guest + auto-fill alamat jika user login) lengkap dengan kotak konfirmasi *"tidak bisa cancel setelah order"*.
- Implementasi `createOrder` server action / API dengan server-side recalculation, atomic stock deduction, dan kode unik 3 digit.
- Implementasi `ManualTransferAdapter` + halaman `/pesanan/[code]` (countdown, salin rekening/total, upload bukti bayar ke Cloudinary/R2, tombol WA) dan `MidtransAdapter` (kerangka Snap + endpoint `/api/webhooks/midtrans` dengan verifikasi SHA-512).
- Implementasi `/lacak` (validasi `orderNumber` + `customerPhone`), `/akun` (alamat & riwayat order), notifikasi Admin (Resend Email / Telegram Bot), dan `/api/cron/expire-orders` (dilindungi `CRON_SECRET`, kompatibel dengan `cron-job.org`, `vercel.json` 1x/hari, dan VPS `crontab`).
- **Checkpoint 3:** Uji alur lengkap: cart -> hitung ongkir (verifikasi cache hit ke-2) -> checkout -> stok berkurang -> upload bukti bayar -> lazy expiry & cron endpoint mengembalikan stok secara idempotent.

## Phase 4: Admin CMS, QA & Deployment (Vercel Hobby + VPS Ready)
- Bangun Dashboard `/admin`:
  - Ringkasan omzet, counter order per status, dan *Low Stock Alert* (`stock <= 3`).
  - Manajemen Produk: CRUD lengkap, multi-foto, varian matriks, Template Size Chart, dan **Quick Stock Edit** inline.
  - Manajemen Pesanan: tab filter status, modal preview bukti bayar + Approve/Reject, input resi, dan Print View Invoice/Label A6.
  - Manajemen Konten & Pengaturan: Kategori, Banner, Rekening Bank, Ongkir Origin, Payment Toggle (Manual / Midtrans Sandbox/Prod), Store Info.
- Optimasi SEO (`generateMetadata` per produk, Open Graph untuk share WA/TikTok, `sitemap.ts`, `robots.ts`).
- Pastikan `vercel.json` hanya memiliki jadwal cron 1x/hari (valid untuk Vercel Hobby) dan sertakan dokumentasi setup `cron-job.org` 15 menit.
- Jalankan workflow `.agents/workflows/pre-deploy-audit.md` (read-only audit), perbaiki temuan kritis, verifikasi `npm run build`, dan deploy ke Vercel Hobby + Neon.
