export const AUDIENCES = {
  KIDS_GIRL: "KIDS_GIRL",
  WOMEN_ADULT: "WOMEN_ADULT",
} as const;

export type Audience = (typeof AUDIENCES)[keyof typeof AUDIENCES];

export const ORDER_STATUSES = {
  PENDING_PAYMENT: "PENDING_PAYMENT",
  WAITING_VERIFICATION: "WAITING_VERIFICATION",
  PROCESSING: "PROCESSING",
  SHIPPED: "SHIPPED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  EXPIRED: "EXPIRED",
} as const;

export type OrderStatus = (typeof ORDER_STATUSES)[keyof typeof ORDER_STATUSES];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Menunggu Pembayaran",
  WAITING_VERIFICATION: "Menunggu Verifikasi",
  PROCESSING: "Sedang Diproses",
  SHIPPED: "Dikirim",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
  EXPIRED: "Kedaluwarsa",
};

export const PAYMENT_PROVIDERS = {
  MANUAL: "MANUAL",
  MIDTRANS: "MIDTRANS",
} as const;

export type PaymentProviderType = (typeof PAYMENT_PROVIDERS)[keyof typeof PAYMENT_PROVIDERS];

export const PAYMENT_STATUSES = {
  PENDING: "PENDING",
  WAITING_VERIFICATION: "WAITING_VERIFICATION",
  PAID: "PAID",
  REJECTED: "REJECTED",
  EXPIRED: "EXPIRED",
} as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[keyof typeof PAYMENT_STATUSES];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "Belum Dibayar",
  WAITING_VERIFICATION: "Menunggu Verifikasi Admin",
  PAID: "Lunas",
  REJECTED: "Bukti Ditolak",
  EXPIRED: "Kedaluwarsa",
};

export const SHIPPING_CACHE_TTL_MS = {
  AREA_SEARCH_MS: 7 * 24 * 60 * 60 * 1000, // 7 days
  SHIPPING_RATES_MS: 24 * 60 * 60 * 1000, // 24 hours
} as const;

export const DEFAULT_ACTIVE_COURIERS = ["jne", "jnt", "sicepat"] as const;

export const AGE_SHORTCUTS = [
  { id: "5-6", label: "5–6 Thn", sizeHint: "S", description: "Tinggi 105–118 cm" },
  { id: "7-8", label: "7–8 Thn", sizeHint: "M", description: "Tinggi 118–130 cm" },
  { id: "9-10", label: "9–10 Thn", sizeHint: "L", description: "Tinggi 130–142 cm" },
  { id: "11-12", label: "11–12 Thn", sizeHint: "XL", description: "Tinggi 142–154 cm" },
] as const;

export type AgeGroupId = (typeof AGE_SHORTCUTS)[number]["id"];

export const CATALOG_SORT_OPTIONS = [
  { value: "newest", label: "Terbaru" },
  { value: "price_asc", label: "Termurah" },
  { value: "price_desc", label: "Termahal" },
  { value: "bestseller", label: "Terlaris" },
] as const;

export type CatalogSortOption = (typeof CATALOG_SORT_OPTIONS)[number]["value"];

export const PRICE_RANGE_PRESETS = [
  { id: "under-100k", label: "Di bawah Rp 100.000", min: 0, max: 100000 },
  { id: "100k-150k", label: "Rp 100.000 – Rp 150.000", min: 100000, max: 150000 },
  { id: "150k-200k", label: "Rp 150.000 – Rp 200.000", min: 150000, max: 200000 },
  { id: "above-200k", label: "Di atas Rp 200.000", min: 200000, max: undefined },
] as const;

export const STORE_DEFAULTS = {
  STORE_NAME: "NANO STORE",
  DEFAULT_WHATSAPP_NUMBER: "6285232005698",
  DEFAULT_WEIGHT_GRAM: 250,
  MIN_SHIPPING_WEIGHT_GRAM: 100,
  LOW_STOCK_THRESHOLD: 3,
  PAYMENT_EXPIRY_HOURS: 6,
  UNIQUE_CODE_MIN: 101,
  UNIQUE_CODE_MAX: 499,
  MAX_CARD_COLOR_DOTS: 4,
  CART_STORAGE_KEY: "nano-store-cart-v1",
  RECENT_ORDERS_STORAGE_KEY: "nano-store-recent-orders-v1",
  MAX_RECENT_ORDERS: 5,
} as const;

export const AVAILABLE_COURIER_OPTIONS = [
  { code: "jne", label: "JNE" },
  { code: "jnt", label: "J&T Express" },
  { code: "sicepat", label: "SiCepat" },
  { code: "pos", label: "POS Indonesia" },
  { code: "tiki", label: "TIKI" },
  { code: "anteraja", label: "AnterAja" },
  { code: "ninja", label: "Ninja Xpress" },
] as const;

export const UPLOAD_LIMITS = {
  MAX_FILE_SIZE_BYTES: 5 * 1024 * 1024,
  ALLOWED_MIME_TYPES: ["image/jpeg", "image/png", "image/webp"] as const,
} as const;

export const POLICY_TEXT = {
  NO_CANCEL_REMINDER:
    "Harap dicek kembali sebelum Order karena tidak bisa CANCEL jika sudah Order.",
  CHECKOUT_CONFIRMATION_LABEL:
    "Saya sudah memeriksa ukuran, warna, dan alamat; pesanan tidak dapat dibatalkan setelah dibuat.",
  RETURN_POLICY_SUMMARY:
    "Tukar ukuran dapat diajukan maksimal 2x24 jam setelah paket diterima dengan kondisi hangtag utuh, belum dicuci, dan menyertakan video unboxing.",
} as const;
