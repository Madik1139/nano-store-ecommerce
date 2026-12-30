import { z } from "zod";

export const addressInputSchema = z.object({
  id: z.string().trim().min(1).optional(),
  label: z
    .string()
    .trim()
    .min(2, "Label alamat minimal 2 karakter (contoh: Rumah, Kantor).")
    .max(40, "Label alamat maksimal 40 karakter."),
  recipientName: z
    .string()
    .trim()
    .min(2, "Nama penerima minimal 2 karakter.")
    .max(100, "Nama penerima terlalu panjang."),
  phone: z
    .string()
    .trim()
    .min(9, "Nomor WhatsApp minimal 9 digit.")
    .max(20, "Nomor WhatsApp tidak valid."),
  addressLine: z
    .string()
    .trim()
    .min(10, "Alamat lengkap minimal 10 karakter.")
    .max(500, "Alamat terlalu panjang."),
  subdistrictId: z
    .string()
    .trim()
    .min(1, "Kecamatan / kota tujuan wajib dipilih."),
  destinationLabel: z
    .string()
    .trim()
    .min(3, "Label tujuan pengiriman tidak valid.")
    .max(200, "Label tujuan terlalu panjang."),
  postalCode: z.string().trim().max(10).default(""),
  isDefault: z.boolean().default(false),
});

export type AddressInput = z.infer<typeof addressInputSchema>;
