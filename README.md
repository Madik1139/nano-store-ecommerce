# NANO STORE — E-Commerce Blueprint & Workspace

Paket *blueprint*, aturan engineering, *skills*, *workflows*, dan knowledge graph untuk membangun web e-commerce **NANO STORE** (pakaian anak perempuan usia 5–12 tahun, siap ekspansi ke lini dewasa).

Dirancang untuk **deploy awal berbiaya Rp 0/bulan di Vercel Hobby + Neon PostgreSQL**, dengan arsitektur **100% portabel (tanpa *vendor lock-in*)** agar mudah di-upgrade ke **VPS Linux sendiri** di masa depan tanpa merombak logika bisnis maupun database.

## Struktur Workspace

```text
.
├── README.md                           # Ringkasan proyek & panduan pakai
├── .gitignore                          # File yang diabaikan Git (.env.local, build, cache)
├── .env.example                        # Template environment variables (Vercel/Neon & VPS ready)
├── vercel.json                         # Fallback cron 1x/hari (valid untuk Vercel Hobby)
├── public/
│   └── logo.png                        # Logo toko NANO STORE
├── docs/
│   ├── DESIGN_SYSTEM.md                # Warna Sky Blue & Pink, tipografi, aturan mobile-first
│   ├── PRD.md                          # Scope MVP, alur belanja, lifecycle order, Admin CMS
│   ├── ARCHITECTURE_&_SCHEMA.md        # Clean Architecture, skema Prisma, adapter, caching & VPS guide
│   └── IMPLEMENTATION_PLAN.md          # Roadmap 4 fase terukur untuk eksekusi bertahap
├── graphify-out/
│   ├── GRAPH_REPORT.md                 # Peta arsitektur & ringkasan hubungan modul
│   ├── graph.json                      # Knowledge graph untuk navigasi cepat
│   └── graph.html                      # Visualisasi graf interaktif (buka di browser)
└── .agents/
    ├── LESSONS.md                      # Catatan guardrail agar tidak mengulang kesalahan yang sama
    ├── rules/
    │   ├── 01-core-engineering.md      # Standar Next.js, TypeScript, Zod, keamanan, anti vendor lock-in
    │   ├── 02-design-system-and-ui.md  # Tema Sky Blue + Pink, mobile-first & UI/UX profesional
    │   ├── 03-domain-invariants.md     # Stok atomik, lazy expiry, adapter payment/shipping, kebijakan toko
    │   ├── 04-workflow-and-safety.md   # Urutan baca wajib, eksekusi per fase, wajib unit test & build check
    │   ├── 05-clean-architecture-and-code.md # Pemisahan UI vs logika bisnis, reuse komponen, clean code
    │   └── 06-lessons-and-graphify.md  # Siklus belajar dari kesalahan & disiplin Graphify
    ├── skills/
    │   ├── auth-storage-security/SKILL.md
    │   ├── clean-architecture-testing/SKILL.md
    │   ├── ecommerce-ui-builder/SKILL.md
    │   ├── payment-shipping-adapter/SKILL.md
    │   ├── prisma-commerce-schema/SKILL.md
    │   └── read-only-audit/SKILL.md
    └── workflows/
        ├── phase-kickoff.md            # Jalankan fase implementasi secara disiplin
        ├── add-feature-safely.md       # Tambah fitur baru tanpa merusak arsitektur
        ├── debug-and-record-lesson.md  # Perbaiki akar masalah & catat pencegahannya
        └── pre-deploy-audit.md         # Audit baca-saja menyeluruh sebelum deploy
```

## Ringkasan Infrastruktur Awal (Biaya Server Rp 0/bulan)

| Komponen | Layanan Awal | Jalur Upgrade VPS |
| :--- | :--- | :--- |
| **Web App** | Vercel (Hobby / Gratis) | VPS Linux (Docker/PM2/Coolify + `output: "standalone"`) |
| **Database** | Neon PostgreSQL (Free via Vercel Storage) | Self-hosted PostgreSQL (`pg_dump` -> `pg_restore`) |
| **Foto & Bukti Bayar** | Cloudinary atau Cloudflare R2 | Tetap di Cloudinary / R2 (tanpa migrasi file) |
| **Auto-Expire Order** | Lazy Expiry Check + `cron-job.org` (15 mnt) + Vercel Cron 1x/hari | Pindah ke `crontab` Linux (15 mnt) |
| **Ongkir & Payment** | RajaOngkir V2 (cached) + Manual Transfer (slot Midtrans siap) | Tidak ada perubahan |

## Cara Memulai Pengembangan

1. **Siapkan logo toko:** Pastikan `public/logo.png` sudah sesuai (dan opsional `public/favicon.ico`).
2. **Siapkan `.env.local`:** Salin `.env.example` menjadi `.env.local` saat mulai masuk **Phase 2**.
3. **Mulai dari Phase 1 terlebih dahulu** dengan prompt berikut:

> Baca seluruh dokumen di `/docs`, `.agents/LESSONS.md`, dan rules di `.agents/rules/`. Jalankan workflow `.agents/workflows/phase-kickoff.md` untuk **Phase 1** saja. Pastikan seluruh unit test, `tsc`, dan `npm run build` lolos bersih sebelum saya review.
