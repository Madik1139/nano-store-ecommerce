# Setup Cron Auto-Expire Pesanan (NANO STORE)

NANO STORE menjaga ketersediaan stok dengan strategi **3 lapis** yang aman untuk **Vercel Hobby (Gratis)** maupun **VPS Linux**:

1. **Utama (Real-Time) — Lazy Expiry Check:** Sistem otomatis memeriksa dan membatalkan pesanan yang melewati `expiresAt` saat pembeli membuka detail produk, saat `createOrder`, saat halaman `/pesanan/[code]` dibuka, dan saat admin membuka `/admin` atau `/admin/pesanan`.
2. **Cadangan Vercel Hobby — `vercel.json` (1x/hari):**
   ```json
   {
     "crons": [
       {
         "path": "/api/cron/expire-orders",
         "schedule": "0 20 * * *"
       }
     ]
   }
   ```
   Jadwal `0 20 * * *` UTC = `03:00 WIB` setiap hari (memenuhi batas Vercel Hobby maksimal 1x/hari).
3. **Terjadwal Tiap 15 Menit — `cron-job.org` (Gratis):**
   - Buat akun di `https://cron-job.org`.
   - Klik **Create Cronjob**.
   - **Title:** `NANO STORE Expire Orders`
   - **URL:** `https://nano-store-ecommerce.vercel.app/api/cron/expire-orders` (ganti ke custom domain jika sudah terpasang).
   - **Request Method:** `GET`
   - **Schedule:** Every `15` minutes (`*/15 * * * *`).
   - **Headers:** Tambahkan `Authorization` dengan nilai `Bearer <CRON_SECRET>` (sama persis dengan env `CRON_SECRET` di Vercel).
   - **Timeout:** `30` seconds.
   - Uji dengan **Test run** dan pastikan respons HTTP `200 OK` dengan JSON `{ "ok": true, "data": { "expiredCount": ... } }`.

## Migrasi ke VPS Linux (Masa Depan)

Saat berpindah ke VPS, pindahkan pemanggilan 15 menit ke `crontab -e`:

```cron
*/15 * * * * curl -fsS -H "Authorization: Bearer YOUR_CRON_SECRET" https://DOMAIN_ANDA/api/cron/expire-orders >/dev/null 2>&1
```

Endpoint `/api/cron/expire-orders` bersifat **idempotent** dan dilindungi perbandingan `crypto.timingSafeEqual` terhadap `CRON_SECRET`.
