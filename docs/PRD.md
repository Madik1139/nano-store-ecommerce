# PRODUCT REQUIREMENTS DOCUMENT (PRD) — NANO STORE (MVP)

## 1. Product Overview
Website e-commerce mandiri untuk **NANO STORE** (`shopee.co.id/storenano`), menjual pakaian anak perempuan usia 5–12 tahun (saat ini ~94 SKU aktif di marketplace) dengan fondasi arsitektur siap ekspansi ke lini pakaian dewasa.

### Locked Decisions (Fase 1 / MVP)
- **Customer Auth:** Login Opsional (Guest Checkout sebagai jalur utama + Login Google opsional untuk simpan alamat & riwayat order).
- **Payment:** Transfer Manual aktif (kode unik 3 digit + upload bukti + tombol pintas WA) + Slot Midtrans siap aktif via `PaymentAdapter`.
- **Shipping:** RajaOngkir V2 (Komerce Starter) dengan server-side DB caching via `ShippingAdapter`. Asal pengiriman: Tambun / Bekasi Utara (exact subdistrict ID dapat dikonfigurasi di Admin Settings).
- **Order Expiry:** 6 jam (configurable di Admin Settings), dengan atomic stock reservation + real-time Lazy Expiry Check + scheduled expiry endpoint.
- **Hosting & Upgrade Path:** Deploy awal di **Vercel Hobby (Gratis) + Neon PostgreSQL + Cloudinary/R2**, dirancang 100% portabel agar mudah di-upgrade ke **VPS sendiri** tanpa mengubah kode.
- **Store Policy:** Pengingat eksplisit di checkout: *"Harap dicek kembali sebelum Order karena tidak bisa CANCEL jika sudah Order."*
- **Admin Notification:** Email (Resend) + opsi Telegram Bot gratis saat ada order baru atau upload bukti transfer.

## 2. Storefront Features (Pembeli)
1. **Homepage (`/`):**
   - Announcement bar (info pengiriman & pengingat cek pesanan).
   - Hero banner dinamis (dikelola via Admin CMS, mendukung gambar desktop & mobile terpisah).
   - Pintasan cepat usia (`5–6 Thn`, `7–8 Thn`, `9–10 Thn`, `11–12 Thn`) dan kategori (`Dress`, `Atasan`, `Setelan`, `Rok & Celana`).
   - Slot tab segmen `Anak (5–12 Thn)` / `Dewasa` (otomatis tersembunyi selama belum ada produk dewasa berstatus aktif).
   - Section *New Arrival*, *Best Seller*, dan tautan resmi Shopee (`https://shopee.co.id/storenano`), TikTok, serta WhatsApp di footer.
2. **Catalog & Search (`/katalog`):**
   - Pencarian berdasarkan nama produk, deskripsi bahan, atau kategori.
   - Multi-filter: Kategori, Rentang Usia/Ukuran, Warna (*color swatch*), Rentang Harga.
   - Sorting: Terbaru, Termurah, Termahal, Terlaris.
3. **Product Detail Page (`/produk/[slug]`):**
   - Galeri multi-foto 3:4 dengan zoom/lightbox; otomatis pindah ke foto warna terkait saat *color swatch* dipilih.
   - Pemilih varian: Warna + Ukuran & Usia (contoh: `M · 7–8 Thn`) dengan status stok real-time (`Tersedia`, `Sisa X pcs`, `Habis`).
   - Modal **Size Chart** (LD, PB, LP, estimasi tinggi/berat badan anak).
   - Detail bahan, panduan perawatan, dan kebijakan retur/tukar size.
   - Sticky Mobile Bottom Bar untuk Tambah ke Cart & Beli Sekarang.
4. **Cart & Checkout (`/checkout`):**
   - Slide-over Cart Drawer (validasi max qty sesuai stok tersedia).
   - Form alamat + autocomplete pencarian kecamatan/kelurahan (RajaOngkir V2) + pilihan layanan kurir & ongkir otomatis.
   - Checkbox / kotak pengingat kebijakan toko sebelum checkout (*"Saya sudah memeriksa ukuran, warna, dan alamat; pesanan tidak dapat dibatalkan setelah dibuat"*).
   - Pembuatan order secara atomik (mengurangi stok dalam satu transaksi database).
5. **Payment Instruction & Track Order (`/pesanan/[code]` & `/lacak`):**
   - Halaman instruksi bayar: Countdown batas waktu (`tabular-nums`), daftar rekening bank aktif, tombol *Salin Rekening* & *Salin Total* (termasuk 3 digit kode unik).
   - Form upload bukti transfer (langsung ke Cloudinary/R2) + tombol pintas konfirmasi ke WhatsApp admin (*pre-filled message*).
   - Track Order publik dengan validasi `order_number` + `customer_phone` (menampilkan status, catatan penolakan jika ada, dan nomor resi).
6. **Optional Member Area (`/akun`):**
   - Login 1-klik Google (Auth.js).
   - Buku alamat tersimpan & riwayat pesanan (otomatis menghubungkan order tamu lama dengan email yang sama).

## 3. Admin CMS Features (`/admin`)
Dilindungi autentikasi role `ADMIN`:
1. **Dashboard Overview:** Metrik omzet hari ini/bulan ini, jumlah order *Perlu Cek Bukti*, *Siap Packing*, dan daftar *Low Stock Alert* (`stock <= 3`).
2. **Product & Variant Manager:**
   - CRUD produk, pilih `audience` (`KIDS_GIRL` / `WOMEN_ADULT`), kategori, berat (gram, default 250g), harga normal & harga diskon.
   - Multi-image upload (Cloudinary/R2) dengan urutan & pemetaan ke warna varian.
   - Editor varian matriks (Warna + Hex, Ukuran, Label Usia, SKU, Stok).
   - **Quick Stock Edit** langsung di tabel produk/varian (mempercepat sinkronisasi harian terhadap stok Shopee & TikTok).
   - **Size Chart Templates:** Simpan & pakai ulang preset tabel ukuran untuk mempercepat input ~94 produk.
3. **Order & Payment Verification:**
   - Tab status: `PENDING_PAYMENT`, `WAITING_VERIFICATION`, `PROCESSING`, `SHIPPED`, `COMPLETED`, `CANCELLED`, `EXPIRED`.
   - Modal verifikasi bukti transfer: Preview gambar struk + nominal + kode unik -> tombol **Approve** (`PROCESSING`) atau **Reject + Alasan** (pembeli bisa upload ulang).
   - Input ekspedisi & nomor resi (`SHIPPED`).
   - Print View untuk **Invoice & Label Pengiriman** (ukuran A6 / thermal friendly).
4. **Content & Store Settings:**
   - CRUD Kategori & Hero Banner.
   - CRUD Rekening Bank Transfer Manual.
   - Pengaturan Ongkir (Origin Subdistrict ID, daftar kurir aktif).
   - Pengaturan Payment (toggle Manual Transfer, toggle Midtrans Sandbox/Live, durasi expiry jam, toggle kode unik).
   - Pengaturan Toko (Nomor WA, link Shopee/TikTok, teks Announcement Bar, teks kebijakan retur, Telegram Bot Chat ID / Email notifikasi).

## 4. Order Status Lifecycle
- `PENDING_PAYMENT` -> Order dibuat, stok dikurangi/dikunci atomik. Jika lewat batas waktu -> `EXPIRED` (stok dikembalikan atomik via Lazy Expiry Check atau cron).
- `WAITING_VERIFICATION` -> Pembeli mengunggah bukti transfer manual.
- `PROCESSING` -> Pembayaran disetujui admin (atau webhook `settlement`/`capture` Midtrans).
- `SHIPPED` -> Admin menginput nomor resi pengiriman.
- `COMPLETED` -> Pesanan diterima / selesai.
- `CANCELLED` -> Dibatalkan admin (stok dikembalikan atomik jika belum dikirim).
