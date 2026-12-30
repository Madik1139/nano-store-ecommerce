import { z } from "zod";
import { AUDIENCES, ORDER_STATUSES } from "@/lib/constants";
import { normalizeIndonesianPhone } from "@/lib/domain/phone";

const safeImageUrlSchema = z
  .string()
  .trim()
  .min(1, "URL gambar wajib diisi.")
  .refine(
    (value) =>
      value.startsWith("/") ||
      value.startsWith("https://") ||
      value.startsWith("http://"),
    "URL gambar harus berupa path lokal (/) atau URL HTTP/HTTPS."
  );

const safeLinkUrlSchema = z
  .string()
  .trim()
  .min(1, "Tautan wajib diisi.")
  .refine(
    (value) =>
      value.startsWith("/") ||
      value.startsWith("https://") ||
      value.startsWith("http://"),
    "Tautan harus berupa path lokal (/) atau URL HTTP/HTTPS."
  );

const optionalNullableString = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((val) => {
    if (!val || val.trim() === "") return null;
    return val.trim();
  });

const optionalNonNegativeInt = z
  .preprocess((value) => {
    if (value === undefined || value === null || value === "") return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.round(parsed) : Number.NaN;
  }, z.number().int().nonnegative("Nominal tidak boleh negatif.").nullable());

export const adminOrderStatusFilterSchema = z
  .enum([
    ORDER_STATUSES.PENDING_PAYMENT,
    ORDER_STATUSES.WAITING_VERIFICATION,
    ORDER_STATUSES.PROCESSING,
    ORDER_STATUSES.SHIPPED,
    ORDER_STATUSES.COMPLETED,
    ORDER_STATUSES.CANCELLED,
    ORDER_STATUSES.EXPIRED,
  ])
  .optional();

export const approvePaymentSchema = z.object({
  orderId: z.string().trim().min(1, "ID pesanan tidak valid."),
});

export const rejectPaymentSchema = z.object({
  orderId: z.string().trim().min(1, "ID pesanan tidak valid."),
  rejectionReason: z
    .string()
    .trim()
    .min(5, "Alasan penolakan minimal 5 karakter.")
    .max(300, "Alasan penolakan maksimal 300 karakter."),
});

export const shipOrderSchema = z.object({
  orderId: z.string().trim().min(1, "ID pesanan tidak valid."),
  trackingNumber: z
    .string()
    .trim()
    .min(3, "Nomor resi minimal 3 karakter.")
    .max(80, "Nomor resi maksimal 80 karakter."),
});

export const completeOrderSchema = z.object({
  orderId: z.string().trim().min(1, "ID pesanan tidak valid."),
});

export const cancelOrderSchema = z.object({
  orderId: z.string().trim().min(1, "ID pesanan tidak valid."),
});

export const updateVariantStockSchema = z.object({
  variantId: z.string().trim().min(1, "ID varian tidak valid."),
  stock: z.coerce
    .number()
    .int("Stok harus berupa bilangan bulat.")
    .min(0, "Stok tidak boleh kurang dari 0.")
    .max(99999, "Stok melebihi batas maksimal."),
});

export const productVariantInputSchema = z.object({
  id: z.string().trim().optional(),
  sku: z
    .string()
    .trim()
    .min(2, "SKU varian minimal 2 karakter.")
    .max(60, "SKU varian maksimal 60 karakter."),
  colorName: z
    .string()
    .trim()
    .min(1, "Nama warna wajib diisi.")
    .max(50, "Nama warna maksimal 50 karakter."),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Kode warna hex harus format #RRGGBB."),
  sizeLabel: z
    .string()
    .trim()
    .min(1, "Ukuran wajib diisi.")
    .max(20, "Ukuran maksimal 20 karakter."),
  ageLabel: optionalNullableString,
  priceOverride: optionalNonNegativeInt,
  stock: z.coerce
    .number()
    .int("Stok harus bilangan bulat.")
    .min(0, "Stok tidak boleh negatif.")
    .max(99999, "Stok terlalu besar."),
  isActive: z.boolean().default(true),
});

export const productImageInputSchema = z.object({
  id: z.string().trim().optional(),
  url: safeImageUrlSchema,
  alt: z.string().trim().max(160).default(""),
  colorName: optionalNullableString,
  isPrimary: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const sizeChartInputSchema = z.object({
  title: z.string().trim().min(1, "Judul panduan ukuran wajib diisi.").max(120),
  note: z.string().trim().max(300).default(""),
  headers: z.array(z.string().trim().min(1)).min(2, "Minimal 2 kolom ukuran."),
  rows: z.array(z.array(z.string().trim())),
});

export const upsertProductSchema = z
  .object({
    id: z.string().trim().optional(),
    name: z.string().trim().min(2, "Nama produk minimal 2 karakter.").max(140),
    slug: z
      .string()
      .trim()
      .min(2, "Slug produk minimal 2 karakter.")
      .max(160)
      .regex(/^[a-z0-9-]+$/, "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung."),
    description: z.string().trim().min(5, "Deskripsi produk minimal 5 karakter.").max(2000),
    material: z.string().trim().min(2, "Informasi bahan wajib diisi.").max(300),
    careInstructions: z.string().trim().min(2, "Panduan perawatan wajib diisi.").max(500),
    audience: z.enum([AUDIENCES.KIDS_GIRL, AUDIENCES.WOMEN_ADULT]),
    categoryId: z.string().trim().min(1, "Kategori wajib dipilih."),
    basePrice: z.coerce
      .number()
      .int("Harga harus bilangan bulat.")
      .min(1000, "Harga minimal Rp 1.000."),
    compareAtPrice: optionalNonNegativeInt,
    weightGram: z.coerce
      .number()
      .int("Berat harus bilangan bulat.")
      .min(50, "Berat minimal 50 gram.")
      .max(50000, "Berat maksimal 50.000 gram."),
    sizeChart: sizeChartInputSchema,
    isFeatured: z.boolean().default(false),
    isNewArrival: z.boolean().default(false),
    isBestSeller: z.boolean().default(false),
    isActive: z.boolean().default(true),
    images: z.array(productImageInputSchema).min(1, "Unggah atau tambahkan minimal 1 foto produk."),
    variants: z.array(productVariantInputSchema).min(1, "Tambahkan minimal 1 varian produk."),
  })
  .superRefine((data, ctx) => {
    const seenSkus = new Set<string>();
    data.variants.forEach((variant, index) => {
      const normalizedSku = variant.sku.trim().toUpperCase();
      if (seenSkus.has(normalizedSku)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["variants", index, "sku"],
          message: `SKU ${normalizedSku} duplikat.`,
        });
      }
      seenSkus.add(normalizedSku);
    });

    if (data.compareAtPrice !== null && data.compareAtPrice <= data.basePrice) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["compareAtPrice"],
        message: "Harga coret harus lebih besar dari harga jual.",
      });
    }
  });

export const upsertSizeChartTemplateSchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(2, "Nama template minimal 2 karakter.").max(100),
  audience: z.enum([AUDIENCES.KIDS_GIRL, AUDIENCES.WOMEN_ADULT]),
  headers: z.array(z.string().trim().min(1)).min(2, "Minimal 2 kolom ukuran."),
  rows: z.array(z.array(z.string().trim())).min(1, "Minimal 1 baris ukuran."),
});

export const upsertCategorySchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter.").max(60),
  slug: z
    .string()
    .trim()
    .min(2, "Slug minimal 2 karakter.")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung."),
  description: optionalNullableString,
  audience: z.enum([AUDIENCES.KIDS_GIRL, AUDIENCES.WOMEN_ADULT]),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const upsertBannerSchema = z.object({
  id: z.string().trim().optional(),
  eyebrow: optionalNullableString,
  title: z.string().trim().min(2, "Judul banner minimal 2 karakter.").max(120),
  subtitle: z.string().trim().min(2, "Subjudul banner wajib diisi.").max(320),
  ctaText: z.string().trim().min(2, "Teks tombol utama wajib diisi.").max(50),
  ctaUrl: safeLinkUrlSchema,
  secondaryCtaText: optionalNullableString,
  secondaryCtaUrl: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((val) => {
      if (!val || val.trim() === "") return null;
      return val.trim();
    })
    .refine(
      (val) =>
        val === null ||
        val.startsWith("/") ||
        val.startsWith("https://") ||
        val.startsWith("http://"),
      "Tautan sekunder tidak valid."
    ),
  desktopImageUrl: safeImageUrlSchema,
  mobileImageUrl: safeImageUrlSchema,
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const upsertBankAccountSchema = z.object({
  id: z.string().trim().optional(),
  bankName: z.string().trim().min(2, "Nama bank wajib diisi.").max(50),
  accountNumber: z
    .string()
    .trim()
    .min(5, "Nomor rekening minimal 5 digit.")
    .max(30, "Nomor rekening terlalu panjang.")
    .regex(/^[0-9\s-]+$/, "Nomor rekening hanya boleh berisi angka, spasi, atau tanda hubung."),
  accountHolder: z.string().trim().min(2, "Nama pemilik rekening wajib diisi.").max(100),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const updateStoreSettingsSchema = z
  .object({
    storeName: z.string().trim().min(2, "Nama toko wajib diisi.").max(80),
    announcementText: z.string().trim().min(5, "Teks announcement wajib diisi.").max(260),
    whatsappNumber: z
      .string()
      .trim()
      .min(9, "Nomor WhatsApp tidak valid.")
      .max(20, "Nomor WhatsApp terlalu panjang.")
      .transform((value) => normalizeIndonesianPhone(value))
      .refine(
        (value) => value.length >= 10 && value.length <= 16,
        "Format nomor WhatsApp Indonesia tidak valid (contoh: 085232005698)."
      ),
    shopeeUrl: z.string().trim().url("URL Shopee tidak valid."),
    tiktokUrl: z.string().trim().url("URL TikTok tidak valid."),
    originSubdistrictId: z.string().trim().min(1, "ID kecamatan asal pengiriman wajib diisi.").max(100),
    originLabel: z.string().trim().min(2, "Label asal pengiriman wajib diisi.").max(160),
    activeCouriers: z
      .array(z.string().trim().toLowerCase().min(2))
      .min(1, "Pilih minimal 1 kurir aktif."),
    manualTransferEnabled: z.boolean(),
    midtransEnabled: z.boolean(),
    midtransMode: z.enum(["SANDBOX", "PRODUCTION"]),
    paymentExpiryHours: z.coerce
      .number()
      .int("Batas waktu harus bilangan bulat (jam).")
      .min(1, "Minimal 1 jam.")
      .max(72, "Maksimal 72 jam."),
    uniqueCodeEnabled: z.boolean(),
    returnPolicyText: z.string().trim().min(10, "Kebijakan retur minimal 10 karakter.").max(600),
    telegramChatId: optionalNullableString,
    notificationEmail: z
      .string()
      .trim()
      .optional()
      .nullable()
      .transform((val) => (!val || val.trim() === "" ? null : val.trim()))
      .refine(
        (val) => val === null || z.string().email().safeParse(val).success,
        "Format email notifikasi tidak valid."
      ),
  })
  .superRefine((data, ctx) => {
    if (!data.manualTransferEnabled && !data.midtransEnabled) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["manualTransferEnabled"],
        message: "Aktifkan minimal satu metode pembayaran (Manual Transfer atau Midtrans).",
      });
    }
  });

export type UpsertProductInput = z.infer<typeof upsertProductSchema>;
export type UpsertSizeChartTemplateInput = z.infer<typeof upsertSizeChartTemplateSchema>;
export type UpsertCategoryInput = z.infer<typeof upsertCategorySchema>;
export type UpsertBannerInput = z.infer<typeof upsertBannerSchema>;
export type UpsertBankAccountInput = z.infer<typeof upsertBankAccountSchema>;
export type UpdateStoreSettingsInput = z.infer<typeof updateStoreSettingsSchema>;
