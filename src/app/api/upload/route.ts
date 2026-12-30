import { ValidationError } from "@/lib/errors";
import { okJson, toHttpErrorResponse } from "@/lib/http";
import { executeUpload } from "@/lib/services/upload-service";
import { uploadMetadataSchema } from "@/lib/validations/upload";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const rawFile = formData.get("file");
    const rawFolder = formData.get("folder");
    const rawOrderNumber = formData.get("orderNumber");

    const metadata = uploadMetadataSchema.safeParse({
      folder: typeof rawFolder === "string" ? rawFolder : "",
      orderNumber: typeof rawOrderNumber === "string" ? rawOrderNumber : undefined,
    });

    if (!metadata.success) {
      const firstIssue = metadata.error.issues[0]?.message ?? "Parameter upload tidak valid.";
      throw new ValidationError(firstIssue);
    }

    if (!(rawFile instanceof File)) {
      throw new ValidationError("File gambar wajib dilampirkan.");
    }

    const arrayBuffer = await rawFile.arrayBuffer();
    const fileBytes = Buffer.from(arrayBuffer);

    const result = await executeUpload({
      fileBytes,
      declaredMimeType: rawFile.type,
      originalFilename: rawFile.name,
      folder: metadata.data.folder,
      orderNumber: metadata.data.orderNumber,
    });

    return okJson(result, 201);
  } catch (error) {
    return toHttpErrorResponse(error);
  }
}
