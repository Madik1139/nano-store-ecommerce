import { describe, expect, it, vi } from "vitest";
import { ForbiddenError, NotFoundError, UnauthorizedError, ValidationError } from "@/lib/errors";
import { createUploadService } from "@/lib/services/upload-service";
import type { StorageProvider } from "@/lib/storage/types";

const VALID_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);

function makeProvider(): StorageProvider {
  return {
    uploadImage: vi.fn().mockResolvedValue({
      url: "https://res.cloudinary.com/nano/image/upload/v1/demo.png",
      publicId: "nano-store/products/demo",
      bytes: VALID_PNG.byteLength,
    }),
  };
}

describe("uploadService", () => {
  it("requires admin authorization for product and banner uploads", async () => {
    const provider = makeProvider();
    const service = createUploadService({
      storageProvider: provider,
      orderLookup: { findByOrderNumber: vi.fn() },
      requireAdmin: vi.fn().mockRejectedValue(new UnauthorizedError()),
    });

    await expect(
      service.handleUpload({
        fileBytes: VALID_PNG,
        declaredMimeType: "image/png",
        folder: "products",
      })
    ).rejects.toBeInstanceOf(UnauthorizedError);
    expect(provider.uploadImage).not.toHaveBeenCalled();
  });

  it("uploads product image for authorized admin", async () => {
    const provider = makeProvider();
    const service = createUploadService({
      storageProvider: provider,
      orderLookup: { findByOrderNumber: vi.fn() },
      requireAdmin: vi.fn().mockResolvedValue({ id: "admin-1", role: "ADMIN" }),
    });

    const result = await service.handleUpload({
      fileBytes: VALID_PNG,
      declaredMimeType: "image/png",
      folder: "products",
    });

    expect(result.url).toContain("res.cloudinary.com");
    expect(provider.uploadImage).toHaveBeenCalledWith(VALID_PNG, {
      folder: "products",
      mimeType: "image/png",
      extension: "png",
      filename: undefined,
    });
  });

  it("allows payment-proof upload only for existing pending or waiting orders", async () => {
    const provider = makeProvider();
    const findByOrderNumber = vi
      .fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        id: "o2",
        orderNumber: "NS-20261230-002",
        status: "COMPLETED",
      })
      .mockResolvedValueOnce({
        id: "o3",
        orderNumber: "NS-20261230-003",
        status: "PENDING_PAYMENT",
      });

    const service = createUploadService({
      storageProvider: provider,
      orderLookup: { findByOrderNumber },
      requireAdmin: vi.fn(),
    });

    await expect(
      service.handleUpload({
        fileBytes: VALID_PNG,
        declaredMimeType: "image/png",
        folder: "payment-proofs",
        orderNumber: "NS-404",
      })
    ).rejects.toBeInstanceOf(NotFoundError);

    await expect(
      service.handleUpload({
        fileBytes: VALID_PNG,
        declaredMimeType: "image/png",
        folder: "payment-proofs",
        orderNumber: "NS-20261230-002",
      })
    ).rejects.toBeInstanceOf(ForbiddenError);

    const uploaded = await service.handleUpload({
      fileBytes: VALID_PNG,
      declaredMimeType: "image/png",
      folder: "payment-proofs",
      orderNumber: "NS-20261230-003",
    });
    expect(uploaded.publicId).toBe("nano-store/products/demo");
  });

  it("rejects spoofed image content even for authorized admin", async () => {
    const provider = makeProvider();
    const service = createUploadService({
      storageProvider: provider,
      orderLookup: { findByOrderNumber: vi.fn() },
      requireAdmin: vi.fn().mockResolvedValue({ id: "admin-1", role: "ADMIN" }),
    });

    await expect(
      service.handleUpload({
        fileBytes: Buffer.from("not-an-image-at-all"),
        declaredMimeType: "image/png",
        folder: "banners",
      })
    ).rejects.toBeInstanceOf(ValidationError);
    expect(provider.uploadImage).not.toHaveBeenCalled();
  });
});
