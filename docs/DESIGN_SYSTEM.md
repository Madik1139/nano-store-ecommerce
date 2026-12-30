# DESIGN SYSTEM — NANO STORE

## 1. Brand Personality & Visual Direction
- **Brand Name:** NANO STORE (Logo: NANO Official Shop, `public/logo.png`)
- **Target Audience:** Orang tua (mayoritas ibu) yang berbelanja pakaian anak perempuan usia 5–12 tahun, dengan kesiapan ekspansi ke pakaian dewasa.
- **Visual Style:** Fresh, Clean, & Playful Chic — ceria lewat sentuhan biru langit & pink, tetapi tetap rapi seperti butik modern (tidak kekanak-kanakan agar tetap selaras saat lini dewasa rilis).
- **Golden Rule:** Karena logo NANO bersifat multi-warna (*pastel playful*), seluruh permukaan halaman wajib bersih dengan *whitespace* lega agar foto produk baju tetap menjadi fokus utama.

## 2. Color Tokens (Proporsi 60-30-10)
| Token | Name | Hex | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | Cloud White | `#F8FBFF` | Background utama halaman |
| `--bg-surface` | Pure White | `#FFFFFF` | Kartu produk, modal, drawer, panel admin |
| `--primary-main` | Sky Blue | `#38BDF8` | Aksen hero banner, active indicator, elemen dekoratif |
| `--primary-action` | Deep Sky | `#0284C7` | Tombol CTA utama (Tambah ke Cart, Checkout, Bayar) |
| `--primary-hover` | Ocean Sky | `#0369A1` | Hover state tombol CTA utama |
| `--primary-soft` | Mist Sky | `#E0F2FE` | Announcement bar, active pill, soft badge |
| `--accent-pink` | Blossom Pink | `#F472B6` | Aksen emosional, icon highlight, dekorasi ringan |
| `--accent-pink-strong` | Berry Pink | `#EC4899` | Badge Diskon / Sale, indikator jumlah item di Cart |
| `--accent-pink-soft` | Blush Tint | `#FCE7F3` | Background badge promo / label koleksi spesial |
| `--accent-sun` | Sunny Yellow | `#FBBF24` | Aksen mikro (<5%): bintang rating, label Best Seller (selaras huruf A di logo) |
| `--text-primary` | Midnight Slate | `#0F172A` | Judul, harga, teks utama |
| `--text-secondary` | Cool Slate | `#64748B` | Deskripsi, metadata ukuran/usia, placeholder |
| `--border-subtle` | Ice Border | `#E2E8F0` | Garis pemisah kartu, input, tabel size chart |
| `--status-success` | Mint Green | `#10B981` | Status Lunas / Tersedia |
| `--status-warning` | Amber | `#F59E0B` | Status Menunggu Verifikasi / Stok Menipis |
| `--status-danger` | Rose Red | `#EF4444` | Status Ditolak / Habis / Error validasi |

## 3. Typography
Gunakan maksimal **2 font Google Fonts** melalui `next/font/google`:
- **Display & Headings:** `Plus Jakarta Sans` (Weights: 500, 600, 700) — CSS var `--font-jakarta`
- **Body, UI, Harga, & Tabel Ukuran:** `Inter` (Weights: 400, 500, 600, 700) — CSS var `--font-inter`
- **Numeric Rule:** Wajib terapkan `font-variant-numeric: tabular-nums` (`tabular-nums` di Tailwind) pada semua harga, kode order, countdown pembayaran, dan angka Size Chart.

| Token | Font | Weight | Desktop | Mobile | Line Height |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-hero` | Plus Jakarta Sans | 700 | `44px` (`2.75rem`) | `28px` (`1.75rem`) | `1.15` |
| `heading-page` | Plus Jakarta Sans | 700 | `32px` (`2rem`) | `24px` (`1.5rem`) | `1.25` |
| `heading-section` | Plus Jakarta Sans | 600 | `24px` (`1.5rem`) | `20px` (`1.25rem`) | `1.30` |
| `card-title` | Plus Jakarta Sans | 600 | `16px` (`1rem`) | `14px` (`0.875rem`) | `1.40` |
| `price-main` | Inter | 700 | `20px` (`1.25rem`) | `18px` (`1.125rem`) | `1.20` |
| `price-card` | Inter | 600 | `15px` (`0.9375rem`) | `14px` (`0.875rem`) | `1.20` |
| `body-default` | Inter | 400 | `15px` (`0.9375rem`) | `14px` (`0.875rem`) | `1.60` |
| `ui-label` | Inter | 500 | `13px` (`0.8125rem`) | `12px` (`0.75rem`) | `1.30` |
| `badge-micro` | Plus Jakarta Sans | 600 | `11px` (`0.6875rem`) | `11px` (`0.6875rem`) | `1.20` |

## 4. Layout, Radius & Components
- **Container Max Width:** `1280px` (`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`)
- **Border Radius:**
  - Card & Modal: `16px` (`rounded-2xl`)
  - Button & Input: `12px` (`rounded-xl`)
  - Badge & Filter Pill: `9999px` (`rounded-full`)
- **Product Card Standard:**
  - Rasio gambar wajib **3:4** (`aspect-[3/4] object-cover`), hover image swap ke foto ke-2 di desktop.
  - Grid: **2 kolom** di Mobile, **3 kolom** di Tablet, **4 kolom** di Desktop.
  - Tampilkan max 2 baris judul (`line-clamp-2`), harga (`tabular-nums`, + harga coret jika diskon), dan dot pratinjau warna (max 4 dot + `+N`).
  - Label stok habis tampil jelas (overlay lembut + badge netral).
- **Mobile-First Rules:**
  - Filter katalog menggunakan **Bottom Sheet** di mobile dan Sidebar di desktop.
  - Halaman Detail Produk wajib memiliki **Sticky Bottom Bar** di mobile (tombol Tambah ke Cart & Beli Sekarang).
  - Tinggi minimum target sentuh tombol/varian/pill: `44px`.
  - Tidak ada horizontal overflow (`overflow-x-hidden` hanya sebagai pengaman; layout harus responsif secara alami).
