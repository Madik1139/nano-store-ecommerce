# LESSONS LEARNED — NANO STORE

Living engineering log to ensure we **never repeat the same mistake**.
Read this file before starting a new phase or feature, and append a new entry immediately whenever a bug, failed build, architecture violation, or user correction occurs.

---

## Active Guardrails (Pre-Seeded Project Pitfalls)

### L-001 — Memisahkan Logika Bisnis dari UI & Cek Komponen Sebelum Buat Baru
- **Area:** Architecture & UI Components
- **Risiko Kesalahan:** Menaruh query `prisma.*`, kalkulasi harga/diskon/ongkir, atau aturan transisi status order langsung di `page.tsx`/komponen React; atau membuat komponen UI duplikat tanpa mengecek `src/components/` terlebih dahulu.
- **Aturan Pencegahan:**
  - Selalu cek `src/components/ui/`, `src/components/storefront/`, `src/components/admin/`, dan `src/hooks/` sebelum membuat komponen/hook baru. Gunakan atau perluas yang sudah ada jika sesuai.
  - Ikuti arah dependensi satu arah: `UI` -> `Actions/Routes` -> `src/lib/domain/` & `src/lib/services/` -> `src/lib/repositories/` & `src/lib/adapters/`.

### L-002 — Vercel Hobby Cron & Vendor Lock-In
- **Area:** Deployment & Infrastructure
- **Risiko Kesalahan:** Menjadwalkan cron lebih dari `1x/hari` di `vercel.json` (gagal deploy di Vercel Hobby), atau menyimpan file upload ke `public/` (read-only di Vercel), atau memakai `@vercel/blob`/`@vercel/kv`/`@vercel/postgres`.
- **Aturan Pencegahan:**
  - Pertahankan `vercel.json` cron maksimal `1x/hari` + `Lazy Expiry Check` real-time + `cron-job.org` 15 menit.
  - Selalu unggah media melalui `src/lib/storage/` (Cloudinary / Cloudflare R2).

### L-003 — Atomic Stock & Server-Authoritative Pricing
- **Area:** Checkout & Inventory Concurrency
- **Risiko Kesalahan:** Mempercayai harga/berat/ongkir dari browser, atau mengurangi stok tanpa transaksi atomik sehingga terjadi overselling, atau mengembalikan stok dua kali saat order kadaluarsa/dibatalkan.
- **Aturan Pencegahan:**
  - Hitung ulang seluruh harga, berat, ongkir, dan kode unik di server (`src/lib/domain/` + `src/lib/services/`).
  - Deduksi stok wajib `updateMany({ where: { id, stock: { gte: qty } } })` di dalam `prisma.$transaction`.
  - Restorasi stok wajib memeriksa `stockRestoredAt === null` di dalam transaksi.

### L-004 — Unit Test Wajib Jalan & Lolos di Setiap Perubahan
- **Area:** Quality Assurance & Testing
- **Risiko Kesalahan:** Menambah fitur, komponen UI, hook, atau fungsi domain tanpa unit test atau lupa menjalankan test sehingga regresi baru ketahuan saat build/produksi.
- **Aturan Pencegahan:**
  - Setiap penambahan atau perubahan fitur/komponen/logika wajib disertai penambahan atau pembaruan unit test (Vitest + Testing Library).
  - Selalu jalankan `npm test` bersama `npx tsc --noEmit`, `npm run lint`, dan `npm run build` — pastikan 100% test lolos sebelum melaporkan selesai.

### L-005 — Mobile-First, Responsive & Anti-AI-Slop Boutique UI/UX
- **Area:** Storefront & Admin UI/UX
- **Risiko Kesalahan:** Desain desktop-only yang overflow di `375px`, target sentuh terlalu kecil, atau tampilan generik "AI slop" (gradien neon/ungu berlebihan, emoji acak di tombol/heading, glassmorphism berlebihan, kartu filler generik).
- **Aturan Pencegahan:**
  - Tulis styling mobile-first (`375px` -> `md:` -> `lg:`), target sentuh minimal `44px`, nol horizontal overflow.
  - Jaga estetika butik fashion anak yang bersih, modern, photography-first (`aspect-[3/4]`), whitespace lega, hierarki tipografi rapi (`Plus Jakarta Sans` + `Inter` `tabular-nums`), dan tanpa ornamen AI-slop.

---

### L-006 — Cache `.next` Korup Pasca Gagal Unduh `next/font/google` Offline
- **Tanggal & Area:** 2026-12-30 — Build & Toolchain
- **Apa yang Terjadi:** Setelah `npm run build` pertama gagal mengakses Google Fonts di mode tanpa jaringan, build ulang berikutnya langsung gagal dengan `TypeError: Cannot read properties of null (reading '1')` di `@next/font/dist/google/loader.js`.
- **Akar Masalah:** Artefak cache parsial di direktori `.next/` dari build offline sebelumnya tidak dibersihkan sebelum build ulang.
- **Aturan Pencegahan:** Hapus direktori `.next/` terlebih dahulu sebelum mengulang `npm run build` apabila build sebelumnya gagal saat mengunduh aset eksternal (`next/font/google`).

---

### L-007 — Flaky Timeout 5000ms pada Test Interaktif Radix Dialog di Windows Parallel Vitest
- **Tanggal & Area:** 2026-12-30 — Testing (Vitest + Testing Library)
- **Apa yang Terjadi:** Test `ProductDetailClient.test.tsx` sempat timeout di batas default `5000ms` saat menjalankan 4 klik `userEvent` berurutan (termasuk buka-tutup Radix Dialog) secara paralel dengan 18 file test jsdom lain di Windows.
- **Akar Masalah:** Satu kasus test terlalu gemuk menggabungkan beberapa skenario interaksi UI sekaligus dan default timeout Vitest (`5000ms`) terlalu ketat untuk worker jsdom paralel di Windows.
- **Aturan Pencegahan:** Pecah test komponen interaktif menjadi test kecil yang fokus per perilaku, dan tetapkan `testTimeout: 15000` di `vitest.config.ts`.

---

### L-008 — Jangan Cantumkan Kata "Phase" / "Fase" di Pesan Commit Git
- **Tanggal & Area:** 2026-12-30 — Git & Commit Hygiene
- **Apa yang Terjadi:** Pesan commit awal mencantumkan label internal `"Phase 1"` (`feat: complete Phase 1 ...`), lalu user meminta agar kata `phase`/`fase` tidak dicantumkan di pesan commit mana pun.
- **Akar Masalah:** Pesan commit mengadopsi istilah roadmap internal (`IMPLEMENTATION_PLAN.md`) alih-alih mendeskripsikan perubahan fitur secara langsung.
- **Aturan Pencegahan:** Tulis setiap pesan commit secara deskriptif berdasarkan fitur/perubahan nyata (misal `feat: setup project foundation, design system, and storefront UI`) tanpa pernah menyebut kata `phase` atau `fase`.

---

## Template Entri Baru

```markdown
### L-XXX — Judul Singkat Masalah
- **Tanggal & Area:** YYYY-MM-DD — [UI / API / DB / Build / Auth / dll.]
- **Apa yang Terjadi:** [Gejala error atau koreksi]
- **Akar Masalah:** [Penyebab teknis utama]
- **Aturan Pencegahan:** [Langkah konkret agar tidak terulang]
```
