import { describe, expect, it } from "vitest";
import { verifyCronBearerToken } from "@/lib/security/cron-auth";

describe("verifyCronBearerToken", () => {
  it("accepts matching Bearer secret and rejects invalid headers", () => {
    const secret = "super-secret-cron-token-2026";

    expect(verifyCronBearerToken(`Bearer ${secret}`, secret)).toBe(true);
    expect(verifyCronBearerToken(`bearer ${secret}`, secret)).toBe(true);

    expect(verifyCronBearerToken(null, secret)).toBe(false);
    expect(verifyCronBearerToken("", secret)).toBe(false);
    expect(verifyCronBearerToken(`Basic ${secret}`, secret)).toBe(false);
    expect(verifyCronBearerToken("Bearer wrong-token", secret)).toBe(false);
    expect(verifyCronBearerToken(`Bearer ${secret}`, "")).toBe(false);
  });
});
