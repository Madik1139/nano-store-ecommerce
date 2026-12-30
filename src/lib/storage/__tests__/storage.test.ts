import { createHash } from "crypto";
import { describe, expect, it, vi } from "vitest";
import { ExternalProviderError } from "@/lib/errors";
import {
  CloudinaryStorageAdapter,
  createCloudinarySignature,
} from "@/lib/storage/cloudinary";
import { createStorageProvider } from "@/lib/storage";
import {
  CloudflareR2StorageAdapter,
  createR2SignedHeaders,
} from "@/lib/storage/r2";

describe("external storage adapters", () => {
  it("computes deterministic Cloudinary SHA-1 signature", () => {
    const signature = createCloudinarySignature(
      { timestamp: "1700000000", folder: "nano-store/products", public_id: "abc" },
      "secret123"
    );
    const expected = createHash("sha1")
      .update("folder=nano-store/products&public_id=abc&timestamp=1700000000secret123")
      .digest("hex");
    expect(signature).toBe(expected);
  });

  it("uploads to Cloudinary REST endpoint and maps response", async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          secure_url: "https://res.cloudinary.com/nano/image/upload/v1/nano-store/products/test.jpg",
          public_id: "nano-store/products/test",
          width: 900,
          height: 1200,
          bytes: 4096,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const adapter = new CloudinaryStorageAdapter(
      { cloudName: "nano", apiKey: "key", apiSecret: "secret" },
      mockFetch
    );

    const result = await adapter.uploadImage(Buffer.from("jpeg-bytes"), {
      folder: "products",
      mimeType: "image/jpeg",
      extension: "jpg",
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch.mock.calls[0]?.[0]).toBe(
      "https://api.cloudinary.com/v1_1/nano/image/upload"
    );
    expect(result.url).toContain("res.cloudinary.com");
    expect(result.publicId).toBe("nano-store/products/test");
    expect(result.bytes).toBe(4096);
  });

  it("throws ExternalProviderError when Cloudinary returns failure", async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ error: { message: "Invalid signature" } }), {
        status: 401,
      })
    );

    const adapter = new CloudinaryStorageAdapter(
      { cloudName: "nano", apiKey: "key", apiSecret: "secret" },
      mockFetch
    );

    await expect(
      adapter.uploadImage(Buffer.from("x"), {
        folder: "products",
        mimeType: "image/jpeg",
        extension: "jpg",
      })
    ).rejects.toBeInstanceOf(ExternalProviderError);
  });

  it("generates valid AWS4-HMAC-SHA256 headers and uploads to Cloudflare R2 via fetch", async () => {
    const signed = createR2SignedHeaders({
      method: "PUT",
      host: "acc.r2.cloudflarestorage.com",
      canonicalUri: "/nano-media/nano-store/products/demo.webp",
      payload: Buffer.from("webp-bytes"),
      accessKeyId: "AKIA_TEST",
      secretAccessKey: "SECRET_TEST",
      contentType: "image/webp",
      cacheControl: "public, max-age=31536000, immutable",
      now: new Date("2026-12-30T10:00:00.000Z"),
    });

    expect(signed.Authorization).toMatch(
      /^AWS4-HMAC-SHA256 Credential=AKIA_TEST\/20261230\/auto\/s3\/aws4_request, SignedHeaders=cache-control;content-type;host;x-amz-content-sha256;x-amz-date, Signature=[a-f0-9]{64}$/
    );
    expect(signed["x-amz-date"]).toBe("20261230T100000Z");

    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 200 }));

    const adapter = new CloudflareR2StorageAdapter(
      {
        accountId: "acc",
        accessKeyId: "AKIA_TEST",
        secretAccessKey: "SECRET_TEST",
        bucketName: "nano-media",
        publicUrl: "https://media.nanostore.id/",
      },
      mockFetch
    );

    const result = await adapter.uploadImage(Buffer.from("webp-bytes"), {
      folder: "payment-proofs",
      mimeType: "image/webp",
      extension: "webp",
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [endpoint, init] = mockFetch.mock.calls[0]!;
    expect(String(endpoint)).toMatch(
      /^https:\/\/acc\.r2\.cloudflarestorage\.com\/nano-media\/nano-store\/payment-proofs\/.+\.webp$/
    );
    expect(init?.method).toBe("PUT");
    expect(result.url).toMatch(
      /^https:\/\/media\.nanostore\.id\/nano-store\/payment-proofs\/.+\.webp$/
    );
  });

  it("throws ExternalProviderError when Cloudflare R2 returns non-2xx", async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 403 }));
    const adapter = new CloudflareR2StorageAdapter(
      {
        accountId: "acc",
        accessKeyId: "key",
        secretAccessKey: "secret",
        bucketName: "nano-media",
        publicUrl: "https://media.nanostore.id",
      },
      mockFetch
    );

    await expect(
      adapter.uploadImage(Buffer.from("x"), {
        folder: "products",
        mimeType: "image/png",
        extension: "png",
      })
    ).rejects.toBeInstanceOf(ExternalProviderError);
  });

  it("validates factory env selection and fails fast when credentials are missing", () => {
    expect(() =>
      createStorageProvider({ MEDIA_STORAGE_PROVIDER: "CLOUDINARY" })
    ).toThrow(ExternalProviderError);

    expect(() => createStorageProvider({ MEDIA_STORAGE_PROVIDER: "R2" })).toThrow(
      ExternalProviderError
    );

    expect(() =>
      createStorageProvider({ MEDIA_STORAGE_PROVIDER: "LOCAL_DISK" })
    ).toThrow(ExternalProviderError);

    const r2 = createStorageProvider({
      MEDIA_STORAGE_PROVIDER: "R2",
      R2_ACCOUNT_ID: "a",
      R2_ACCESS_KEY_ID: "b",
      R2_SECRET_ACCESS_KEY: "c",
      R2_BUCKET_NAME: "d",
      R2_PUBLIC_URL: "https://cdn.example.com",
    });
    expect(r2).toBeInstanceOf(CloudflareR2StorageAdapter);
  });
});
