import { describe, expect, it } from "vitest";
import { adminLoginSchema } from "@/lib/validations/auth";
import { uploadMetadataSchema } from "@/lib/validations/upload";

describe("auth & upload validation schemas", () => {
  it("validates admin login credentials", () => {
    expect(
      adminLoginSchema.safeParse({
        email: "admin@nanostore.id",
        password: "StrongPassword123!",
      }).success
    ).toBe(true);

    expect(
      adminLoginSchema.safeParse({
        email: "invalid-email",
        password: "StrongPassword123!",
      }).success
    ).toBe(false);

    expect(
      adminLoginSchema.safeParse({
        email: "admin@nanostore.id",
        password: "123",
      }).success
    ).toBe(false);
  });

  it("requires valid orderNumber only for payment-proofs uploads", () => {
    expect(uploadMetadataSchema.safeParse({ folder: "products" }).success).toBe(true);
    expect(uploadMetadataSchema.safeParse({ folder: "banners" }).success).toBe(true);
    expect(uploadMetadataSchema.safeParse({ folder: "payment-proofs" }).success).toBe(false);
    expect(
      uploadMetadataSchema.safeParse({
        folder: "payment-proofs",
        orderNumber: "NS-20261230-001",
      }).success
    ).toBe(true);
    expect(uploadMetadataSchema.safeParse({ folder: "avatars" }).success).toBe(false);
  });
});
