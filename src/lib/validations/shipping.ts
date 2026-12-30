import { z } from "zod";

export const shippingSearchQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(3, "Ketik minimal 3 karakter untuk mencari kecamatan atau kota.")
    .max(80, "Kata kunci pencarian terlalu panjang."),
});

export const shippingRatesRequestSchema = z.object({
  destinationSubdistrictId: z
    .string()
    .trim()
    .min(1, "Tujuan pengiriman wajib dipilih."),
  weightGram: z
    .number({ invalid_type_error: "Berat paket harus berupa angka." })
    .int("Berat paket harus berupa bilangan bulat.")
    .min(1, "Berat paket tidak valid.")
    .max(50000, "Berat paket melebihi batas pengiriman reguler (50 kg)."),
  couriers: z.array(z.string().trim().min(1)).max(10).optional(),
});

export type ShippingSearchQueryInput = z.infer<typeof shippingSearchQuerySchema>;
export type ShippingRatesRequestInput = z.infer<typeof shippingRatesRequestSchema>;
