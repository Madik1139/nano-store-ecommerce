import { z } from "zod";

export const submitPaymentProofSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .min(5, "Nomor pesanan tidak valid.")
    .max(40, "Nomor pesanan tidak valid."),
  proofImageUrl: z
    .string()
    .trim()
    .url("URL bukti transfer tidak valid.")
    .refine(
      (url) => url.startsWith("https://") || url.startsWith("http://"),
      "URL bukti transfer harus menggunakan protokol HTTP/HTTPS."
    ),
});

export const trackOrderSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .min(5, "Masukkan nomor pesanan yang valid (contoh: NS-20261230-001).")
    .max(40, "Nomor pesanan terlalu panjang."),
  customerPhone: z
    .string()
    .trim()
    .min(9, "Masukkan nomor WhatsApp yang digunakan saat checkout.")
    .max(20, "Nomor WhatsApp tidak valid."),
});

export type SubmitPaymentProofInput = z.infer<typeof submitPaymentProofSchema>;
export type TrackOrderInput = z.infer<typeof trackOrderSchema>;
