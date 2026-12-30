import { describe, expect, it } from "vitest";
import { UPLOAD_LIMITS } from "@/lib/constants";
import {
  buildStorageObjectKey,
  detectImageMimeFromBytes,
  isTrustedStorageImageUrl,
  requiresAdminForUploadFolder,
  validateImageUpload,
} from "@/lib/domain/upload-validation";

const JPEG_BYTES = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
const PNG_BYTES = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
const WEBP_BYTES = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, // RIFF
  0x24, 0x00, 0x00, 0x00,
  0x57, 0x45, 0x42, 0x50, // WEBP
]);
const FAKE_BYTES = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37, 0x0a, 0x00, 0x00, 0x00]); // %PDF

describe("upload-validation domain", () => {
  it("detects valid JPEG, PNG, and WebP magic bytes", () => {
    expect(detectImageMimeFromBytes(JPEG_BYTES)).toBe("image/jpeg");
    expect(detectImageMimeFromBytes(PNG_BYTES)).toBe("image/png");
    expect(detectImageMimeFromBytes(WEBP_BYTES)).toBe("image/webp");
    expect(detectImageMimeFromBytes(FAKE_BYTES)).toBeNull();
    expect(detectImageMimeFromBytes(new Uint8Array([0xff, 0xd8]))).toBeNull();
  });

  it("accepts matching valid images within 5MB limit", () => {
    expect(
      validateImageUpload({ bytes: JPEG_BYTES, declaredMimeType: "image/jpeg" })
    ).toEqual({
      ok: true,
      mimeType: "image/jpeg",
      extension: "jpg",
    });
    expect(
      validateImageUpload({ bytes: PNG_BYTES, declaredMimeType: "image/png" })
    ).toEqual({
      ok: true,
      mimeType: "image/png",
      extension: "png",
    });
    expect(
      validateImageUpload({ bytes: WEBP_BYTES, declaredMimeType: "image/webp" })
    ).toEqual({
      ok: true,
      mimeType: "image/webp",
      extension: "webp",
    });
  });

  it("rejects empty files, oversized files, invalid MIME, and spoofed headers", () => {
    expect(
      validateImageUpload({ bytes: new Uint8Array(), declaredMimeType: "image/jpeg" })
    ).toMatchObject({ ok: false, reason: "empty" });

    const oversized = new Uint8Array(UPLOAD_LIMITS.MAX_FILE_SIZE_BYTES + 1);
    oversized.set(JPEG_BYTES);
    expect(
      validateImageUpload({ bytes: oversized, declaredMimeType: "image/jpeg" })
    ).toMatchObject({ ok: false, reason: "too_large" });

    expect(
      validateImageUpload({ bytes: JPEG_BYTES, declaredMimeType: "image/svg+xml" })
    ).toMatchObject({ ok: false, reason: "invalid_mime" });

    expect(
      validateImageUpload({ bytes: FAKE_BYTES, declaredMimeType: "image/jpeg" })
    ).toMatchObject({ ok: false, reason: "invalid_magic_bytes" });

    expect(
      validateImageUpload({ bytes: PNG_BYTES, declaredMimeType: "image/jpeg" })
    ).toMatchObject({ ok: false, reason: "invalid_magic_bytes" });
  });

  it("enforces admin requirement for products and banners only", () => {
    expect(requiresAdminForUploadFolder("products")).toBe(true);
    expect(requiresAdminForUploadFolder("banners")).toBe(true);
    expect(requiresAdminForUploadFolder("payment-proofs")).toBe(false);
  });

  it("sanitizes generated storage object keys", () => {
    expect(buildStorageObjectKey("products", "ABC-123/../x", "PNG")).toBe(
      "nano-store/products/abc-123x.png"
    );
  });

  it("validates proof image URLs against configured Cloudinary/R2 origins", () => {
    expect(
      isTrustedStorageImageUrl(
        "https://res.cloudinary.com/nanostore/image/upload/v1/proof.jpg",
        { cloudinaryCloudName: "nanostore" }
      )
    ).toBe(true);
    expect(
      isTrustedStorageImageUrl(
        "https://res.cloudinary.com/othercloud/image/upload/v1/proof.jpg",
        { cloudinaryCloudName: "nanostore" }
      )
    ).toBe(false);
    expect(
      isTrustedStorageImageUrl(
        "https://media.nanostore.id/nano-store/payment-proofs/abc.webp",
        { r2PublicUrl: "https://media.nanostore.id" }
      )
    ).toBe(true);
    expect(
      isTrustedStorageImageUrl("https://evil.example.com/pixel.png", {
        cloudinaryCloudName: "nanostore",
      })
    ).toBe(false);
    expect(
      isTrustedStorageImageUrl("http://res.cloudinary.com/nanostore/proof.jpg", {
        cloudinaryCloudName: "nanostore",
      })
    ).toBe(false);
  });
});
