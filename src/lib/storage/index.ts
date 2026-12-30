import { ExternalProviderError } from "@/lib/errors";
import { CloudinaryStorageAdapter } from "@/lib/storage/cloudinary";
import { CloudflareR2StorageAdapter } from "@/lib/storage/r2";
import type { StorageProvider } from "@/lib/storage/types";

export function createStorageProvider(
  env: Record<string, string | undefined> = process.env
): StorageProvider {
  const provider = (env.MEDIA_STORAGE_PROVIDER ?? "CLOUDINARY").trim().toUpperCase();

  if (provider === "R2") {
    const accountId = env.R2_ACCOUNT_ID?.trim();
    const accessKeyId = env.R2_ACCESS_KEY_ID?.trim();
    const secretAccessKey = env.R2_SECRET_ACCESS_KEY?.trim();
    const bucketName = env.R2_BUCKET_NAME?.trim();
    const publicUrl = env.R2_PUBLIC_URL?.trim();

    if (!accountId || !accessKeyId || !secretAccessKey || !bucketName || !publicUrl) {
      throw new ExternalProviderError(
        "Konfigurasi penyimpanan Cloudflare R2 belum lengkap.",
        "Missing one or more R2_* environment variables."
      );
    }

    return new CloudflareR2StorageAdapter({
      accountId,
      accessKeyId,
      secretAccessKey,
      bucketName,
      publicUrl,
    });
  }

  if (provider === "CLOUDINARY") {
    const cloudName = env.CLOUDINARY_CLOUD_NAME?.trim();
    const apiKey = env.CLOUDINARY_API_KEY?.trim();
    const apiSecret = env.CLOUDINARY_API_SECRET?.trim();

    if (!cloudName || !apiKey || !apiSecret) {
      throw new ExternalProviderError(
        "Konfigurasi penyimpanan Cloudinary belum lengkap.",
        "Missing one or more CLOUDINARY_* environment variables."
      );
    }

    return new CloudinaryStorageAdapter({
      cloudName,
      apiKey,
      apiSecret,
    });
  }

  throw new ExternalProviderError(
    "Penyedia penyimpanan media tidak dikenali.",
    `Unsupported MEDIA_STORAGE_PROVIDER: ${provider}`
  );
}

let cachedProvider: StorageProvider | null = null;

export function getStorageProvider(): StorageProvider {
  if (!cachedProvider) {
    cachedProvider = createStorageProvider();
  }
  return cachedProvider;
}
