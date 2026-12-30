// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { UnauthorizedError } from "@/lib/errors";

const executeUploadMock = vi.fn();

vi.mock("@/lib/services/upload-service", () => ({
  executeUpload: (input: unknown) => executeUploadMock(input),
}));

import { POST } from "@/app/api/upload/route";

describe("POST /api/upload", () => {
  it("returns 400 when folder is missing or invalid", async () => {
    const formData = new FormData();
    formData.append("folder", "invalid");
    formData.append("file", new File(["abc"], "a.jpg", { type: "image/jpeg" }));

    const response = await POST(
      new Request("http://localhost/api/upload", { method: "POST", body: formData })
    );

    expect(response.status).toBe(400);
    const json = (await response.json()) as { ok: boolean; error: { code: string } };
    expect(json.ok).toBe(false);
    expect(json.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 400 when payment-proofs upload omits orderNumber", async () => {
    const formData = new FormData();
    formData.append("folder", "payment-proofs");
    formData.append("file", new File(["abc"], "proof.jpg", { type: "image/jpeg" }));

    const response = await POST(
      new Request("http://localhost/api/upload", { method: "POST", body: formData })
    );

    expect(response.status).toBe(400);
  });

  it("maps UnauthorizedError cleanly to 401", async () => {
    executeUploadMock.mockRejectedValueOnce(new UnauthorizedError("Silakan login dulu."));
    const formData = new FormData();
    formData.append("folder", "products");
    formData.append("file", new File(["abc"], "dress.jpg", { type: "image/jpeg" }));

    const response = await POST(
      new Request("http://localhost/api/upload", { method: "POST", body: formData })
    );

    expect(response.status).toBe(401);
    const json = (await response.json()) as { ok: boolean; error: { message: string } };
    expect(json.ok).toBe(false);
    expect(json.error.message).toBe("Silakan login dulu.");
  });

  it("returns 201 with upload result on success", async () => {
    executeUploadMock.mockResolvedValueOnce({
      url: "https://res.cloudinary.com/nano/image/upload/v1/item.jpg",
      publicId: "nano-store/products/item",
      bytes: 1200,
    });
    const formData = new FormData();
    formData.append("folder", "products");
    formData.append("file", new File(["abc"], "item.jpg", { type: "image/jpeg" }));

    const response = await POST(
      new Request("http://localhost/api/upload", { method: "POST", body: formData })
    );

    expect(response.status).toBe(201);
    const json = (await response.json()) as {
      ok: boolean;
      data: { url: string; publicId: string };
    };
    expect(json.ok).toBe(true);
    expect(json.data.publicId).toBe("nano-store/products/item");
  });
});
