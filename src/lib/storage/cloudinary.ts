import { createHash, randomUUID } from "crypto";
import { ExternalProviderError } from "@/lib/errors";
import type { StorageProvider, UploadImageOptions, UploadResult } from "@/lib/storage/types";

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

interface CloudinaryUploadResponse {
  secure_url?: string;
  public_id?: string;
  width?: number;
  height?: number;
  bytes?: number;
  error?: { message?: string };
}

export function createCloudinarySignature(
  params: Record<string, string>,
  apiSecret: string
): string {
  const canonical = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(`${canonical}${apiSecret}`).digest("hex");
}

export class CloudinaryStorageAdapter implements StorageProvider {
  private readonly config: CloudinaryConfig;
  private readonly fetchImpl: typeof fetch;

  constructor(config: CloudinaryConfig, fetchImpl: typeof fetch = fetch) {
    this.config = config;
    this.fetchImpl = fetchImpl;
  }

  async uploadImage(file: Buffer, options: UploadImageOptions): Promise<UploadResult> {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const folderPath = `nano-store/${options.folder}`;
    const publicId = randomUUID();

    const signature = createCloudinarySignature(
      {
        folder: folderPath,
        public_id: publicId,
        timestamp,
      },
      this.config.apiSecret
    );

    const formData = new FormData();
    const blob = new Blob([new Uint8Array(file)], { type: options.mimeType });
    formData.append("file", blob, options.filename ?? `${publicId}.${options.extension}`);
    formData.append("api_key", this.config.apiKey);
    formData.append("timestamp", timestamp);
    formData.append("folder", folderPath);
    formData.append("public_id", publicId);
    formData.append("signature", signature);

    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
      this.config.cloudName
    )}/image/upload`;

    const response = await this.fetchImpl(endpoint, {
      method: "POST",
      body: formData,
    });

    const payload = (await response.json().catch(() => ({}))) as CloudinaryUploadResponse;
    if (!response.ok || !payload.secure_url || !payload.public_id) {
      throw new ExternalProviderError(
        "Gagal mengunggah gambar ke layanan penyimpanan. Silakan coba lagi.",
        `Cloudinary upload failed (${response.status}): ${payload.error?.message ?? "unknown"}`
      );
    }

    return {
      url: payload.secure_url,
      publicId: payload.public_id,
      width: payload.width,
      height: payload.height,
      bytes: payload.bytes ?? file.byteLength,
    };
  }

  async deleteImage(publicId: string): Promise<void> {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const signature = createCloudinarySignature(
      {
        public_id: publicId,
        timestamp,
      },
      this.config.apiSecret
    );

    const formData = new FormData();
    formData.append("public_id", publicId);
    formData.append("api_key", this.config.apiKey);
    formData.append("timestamp", timestamp);
    formData.append("signature", signature);

    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
      this.config.cloudName
    )}/image/destroy`;

    const response = await this.fetchImpl(endpoint, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new ExternalProviderError(
        "Gagal menghapus gambar dari layanan penyimpanan.",
        `Cloudinary delete failed (${response.status})`
      );
    }
  }
}
