import { z } from "zod";
import { UPLOAD_FOLDERS } from "@/lib/domain/upload-validation";

export const uploadFolderSchema = z.enum(UPLOAD_FOLDERS, {
  errorMap: () => ({ message: "Folder tujuan upload tidak valid." }),
});

export const uploadOrderNumberSchema = z
  .string()
  .trim()
  .min(5, "Nomor pesanan tidak valid.")
  .max(40, "Nomor pesanan tidak valid.")
  .regex(/^[A-Za-z0-9-]+$/, "Nomor pesanan mengandung karakter tidak valid.");

export const uploadMetadataSchema = z
  .object({
    folder: uploadFolderSchema,
    orderNumber: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.folder === "payment-proofs") {
      const parsed = uploadOrderNumberSchema.safeParse(data.orderNumber ?? "");
      if (!parsed.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["orderNumber"],
          message: "Nomor pesanan wajib diisi untuk unggah bukti transfer.",
        });
      }
    }
  });

export type UploadMetadataInput = z.infer<typeof uploadMetadataSchema>;
