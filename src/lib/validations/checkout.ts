import { z } from "zod";
import { PAYMENT_PROVIDERS } from "@/lib/constants";

export const checkoutItemSchema = z.object({
  variantId: z.string().trim().min(1, "Varian produk tidak valid."),
  quantity: z
    .number({ invalid_type_error: "Jumlah item harus berupa angka." })
    .int("Jumlah item harus berupa bilangan bulat.")
    .min(1, "Jumlah minimal 1 pcs.")
    .max(50, "Jumlah maksimal 50 pcs per varian."),
});

export const createOrderSchema = z.object({
  items: z
    .array(checkoutItemSchema)
    .min(1, "Keranjang belanja kosong. Tambahkan produk terlebih dahulu.")
    .max(50, "Terlalu banyak jenis item dalam satu pesanan."),
  customerName: z
    .string()
    .trim()
    .min(2, "Nama penerima minimal 2 karakter.")
    .max(100, "Nama penerima terlalu panjang."),
  customerPhone: z
    .string()
    .trim()
    .min(9, "Nomor WhatsApp minimal 9 digit.")
    .max(20, "Nomor WhatsApp tidak valid."),
  customerEmail: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .optional()
    .or(z.literal("")),
  shippingAddress: z
    .string()
    .trim()
    .min(10, "Alamat lengkap minimal 10 karakter (nama jalan, RT/RW, nomor rumah).")
    .max(500, "Alamat terlalu panjang."),
  destinationSubdistrictId: z
    .string()
    .trim()
    .min(1, "Kecamatan / kota tujuan wajib dipilih."),
  destinationLabel: z
    .string()
    .trim()
    .min(3, "Label tujuan pengiriman tidak valid.")
    .max(200, "Label tujuan terlalu panjang."),
  postalCode: z.string().trim().max(10).optional().or(z.literal("")),
  courierCode: z.string().trim().min(1, "Kurir pengiriman wajib dipilih."),
  courierService: z.string().trim().min(1, "Layanan pengiriman wajib dipilih."),
  paymentMethod: z
    .enum([PAYMENT_PROVIDERS.MANUAL, PAYMENT_PROVIDERS.MIDTRANS])
    .default(PAYMENT_PROVIDERS.MANUAL),
  notes: z.string().trim().max(300, "Catatan maksimal 300 karakter.").optional().or(z.literal("")),
  confirmNoCancel: z.literal(true, {
    errorMap: () => ({
      message: "Harap centang persetujuan kebijakan pesanan sebelum melanjutkan.",
    }),
  }),
  saveAddress: z.boolean().optional(),
  addressLabel: z.string().trim().max(40).optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
