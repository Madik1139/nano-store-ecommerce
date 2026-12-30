import { UPLOAD_LIMITS } from "@/lib/constants";

export const UPLOAD_FOLDERS = ["products", "banners", "payment-proofs"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export type AllowedImageMimeType = (typeof UPLOAD_LIMITS.ALLOWED_MIME_TYPES)[number];

const MIME_TO_EXTENSION: Record<AllowedImageMimeType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export interface UploadValidationSuccess {
  ok: true;
  mimeType: AllowedImageMimeType;
  extension: string;
}

export interface UploadValidationFailure {
  ok: false;
  reason: "empty" | "too_large" | "invalid_mime" | "invalid_magic_bytes";
  message: string;
}

export type UploadValidationResult = UploadValidationSuccess | UploadValidationFailure;

export function isAllowedImageMimeType(value: string): value is AllowedImageMimeType {
  return (UPLOAD_LIMITS.ALLOWED_MIME_TYPES as readonly string[]).includes(value);
}

export function detectImageMimeFromBytes(bytes: Uint8Array): AllowedImageMimeType | null {
  if (bytes.length < 12) {
    return null;
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: "RIFF" ???? "WEBP"
  const isRiff =
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46;
  const isWebp =
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;

  if (isRiff && isWebp) {
    return "image/webp";
  }

  return null;
}

export function validateImageUpload(input: {
  bytes: Uint8Array;
  declaredMimeType: string;
  maxBytes?: number;
}): UploadValidationResult {
  const maxBytes = input.maxBytes ?? UPLOAD_LIMITS.MAX_FILE_SIZE_BYTES;

  if (input.bytes.byteLength === 0) {
    return {
      ok: false,
      reason: "empty",
      message: "File gambar tidak boleh kosong.",
    };
  }

  if (input.bytes.byteLength > maxBytes) {
    const maxMb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
    return {
      ok: false,
      reason: "too_large",
      message: `Ukuran file maksimal ${maxMb} MB.`,
    };
  }

  const normalizedMime = input.declaredMimeType.trim().toLowerCase();
  if (!isAllowedImageMimeType(normalizedMime)) {
    return {
      ok: false,
      reason: "invalid_mime",
      message: "Format gambar harus JPG, PNG, atau WebP.",
    };
  }

  const detectedMime = detectImageMimeFromBytes(input.bytes);
  if (!detectedMime || detectedMime !== normalizedMime) {
    return {
      ok: false,
      reason: "invalid_magic_bytes",
      message: "Isi file tidak cocok dengan format gambar yang diizinkan.",
    };
  }

  return {
    ok: true,
    mimeType: detectedMime,
    extension: MIME_TO_EXTENSION[detectedMime],
  };
}

export function requiresAdminForUploadFolder(folder: UploadFolder): boolean {
  return folder === "products" || folder === "banners";
}

export function buildStorageObjectKey(
  folder: UploadFolder,
  uniqueId: string,
  extension: string
): string {
  const safeId = uniqueId
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "")
    .slice(0, 64);
  const safeExt = extension.toLowerCase().replace(/[^a-z0-9]/g, "");
  return `nano-store/${folder}/${safeId || "image"}.${safeExt || "jpg"}`;
}

export interface TrustedStorageConfig {
  cloudinaryCloudName?: string;
  r2PublicUrl?: string;
}

export function isTrustedStorageImageUrl(
  rawUrl: string,
  config: TrustedStorageConfig = {}
): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return false;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }

  const cloudName = config.cloudinaryCloudName?.trim();
  const r2PublicUrl = config.r2PublicUrl?.trim().replace(/\/+$/, "");

  if (cloudName) {
    if (
      parsed.protocol === "https:" &&
      parsed.hostname.toLowerCase() === "res.cloudinary.com" &&
      parsed.pathname.startsWith(`/${cloudName}/`)
    ) {
      return true;
    }
  }

  if (r2PublicUrl) {
    try {
      const r2Base = new URL(r2PublicUrl);
      const r2Prefix = r2Base.pathname.replace(/\/+$/, "");
      if (
        parsed.origin === r2Base.origin &&
        parsed.pathname.startsWith(`${r2Prefix}/`)
      ) {
        return true;
      }
    } catch {
      // Ignore malformed env URL
    }
  }

  if (cloudName || r2PublicUrl) {
    return false;
  }

  // Fallback when neither storage env is explicitly set: allow standard Cloudinary / R2 hosts over HTTPS
  if (parsed.protocol !== "https:") {
    return false;
  }

  const host = parsed.hostname.toLowerCase();
  return (
    host === "res.cloudinary.com" ||
    host.endsWith(".r2.dev") ||
    host.endsWith(".r2.cloudflarestorage.com")
  );
}
