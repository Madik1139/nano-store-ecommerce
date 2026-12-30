import { createHash, createHmac, randomUUID } from "crypto";
import { buildStorageObjectKey } from "@/lib/domain/upload-validation";
import { ExternalProviderError } from "@/lib/errors";
import type { StorageProvider, UploadImageOptions, UploadResult } from "@/lib/storage/types";

export interface CloudflareR2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicUrl: string;
}

function sha256Hex(payload: Buffer | string): string {
  return createHash("sha256").update(payload).digest("hex");
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return createHmac("sha256", key).update(data).digest();
}

function encodeR2ObjectKey(key: string): string {
  return key
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

export function createR2SignedHeaders(input: {
  method: "PUT" | "DELETE";
  host: string;
  canonicalUri: string;
  payload: Buffer;
  accessKeyId: string;
  secretAccessKey: string;
  contentType?: string;
  cacheControl?: string;
  now?: Date;
}): Record<string, string> {
  const date = input.now ?? new Date();
  const amzDate = date.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const region = "auto";
  const service = "s3";

  const payloadHash = sha256Hex(input.payload);
  const headerEntries: Array<[string, string]> = [
    ["host", input.host],
    ["x-amz-content-sha256", payloadHash],
    ["x-amz-date", amzDate],
  ];

  if (input.contentType) {
    headerEntries.push(["content-type", input.contentType]);
  }
  if (input.cacheControl) {
    headerEntries.push(["cache-control", input.cacheControl]);
  }

  headerEntries.sort(([a], [b]) => a.localeCompare(b));

  const canonicalHeaders = headerEntries
    .map(([key, value]) => `${key}:${value.trim()}\n`)
    .join("");
  const signedHeaders = headerEntries.map(([key]) => key).join(";");

  const canonicalRequest = [
    input.method,
    input.canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${input.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = hmacSha256(kSigning, stringToSign).toString("hex");

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${input.accessKeyId}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const result: Record<string, string> = {
    Authorization: authorization,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };

  if (input.contentType) {
    result["Content-Type"] = input.contentType;
  }
  if (input.cacheControl) {
    result["Cache-Control"] = input.cacheControl;
  }

  return result;
}

export class CloudflareR2StorageAdapter implements StorageProvider {
  private readonly config: CloudflareR2Config;
  private readonly publicBaseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(config: CloudflareR2Config, fetchImpl: typeof fetch = fetch) {
    this.config = config;
    this.publicBaseUrl = config.publicUrl.replace(/\/+$/, "");
    this.fetchImpl = fetchImpl;
  }

  async uploadImage(file: Buffer, options: UploadImageOptions): Promise<UploadResult> {
    const key = buildStorageObjectKey(options.folder, randomUUID(), options.extension);
    const host = `${this.config.accountId}.r2.cloudflarestorage.com`;
    const canonicalUri = `/${encodeURIComponent(this.config.bucketName)}/${encodeR2ObjectKey(key)}`;
    const cacheControl = "public, max-age=31536000, immutable";

    const headers = createR2SignedHeaders({
      method: "PUT",
      host,
      canonicalUri,
      payload: file,
      accessKeyId: this.config.accessKeyId,
      secretAccessKey: this.config.secretAccessKey,
      contentType: options.mimeType,
      cacheControl,
    });

    const response = await this.fetchImpl(`https://${host}${canonicalUri}`, {
      method: "PUT",
      headers,
      body: new Uint8Array(file),
    });

    if (!response.ok) {
      throw new ExternalProviderError(
        "Gagal mengunggah gambar ke layanan penyimpanan. Silakan coba lagi.",
        `Cloudflare R2 upload failed (${response.status})`
      );
    }

    return {
      url: `${this.publicBaseUrl}/${key}`,
      publicId: key,
      bytes: file.byteLength,
    };
  }

  async deleteImage(publicId: string): Promise<void> {
    const host = `${this.config.accountId}.r2.cloudflarestorage.com`;
    const canonicalUri = `/${encodeURIComponent(this.config.bucketName)}/${encodeR2ObjectKey(publicId)}`;

    const headers = createR2SignedHeaders({
      method: "DELETE",
      host,
      canonicalUri,
      payload: Buffer.alloc(0),
      accessKeyId: this.config.accessKeyId,
      secretAccessKey: this.config.secretAccessKey,
    });

    const response = await this.fetchImpl(`https://${host}${canonicalUri}`, {
      method: "DELETE",
      headers,
    });

    if (!response.ok && response.status !== 404) {
      throw new ExternalProviderError(
        "Gagal menghapus gambar dari layanan penyimpanan.",
        `Cloudflare R2 delete failed (${response.status})`
      );
    }
  }
}
