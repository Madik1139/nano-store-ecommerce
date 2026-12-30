import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/security/password";

describe("password hashing utility", () => {
  it("hashes password with random salt and verifies accurately", () => {
    const firstHash = hashPassword("StrongPass123!");
    const secondHash = hashPassword("StrongPass123!");

    expect(firstHash.startsWith("scrypt$")).toBe(true);
    expect(firstHash).not.toBe(secondHash);
    expect(verifyPassword("StrongPass123!", firstHash)).toBe(true);
    expect(verifyPassword("WrongPass123!", firstHash)).toBe(false);
  });

  it("rejects short passwords on hash and malformed hashes on verify", () => {
    expect(() => hashPassword("short")).toThrow();
    expect(verifyPassword("StrongPass123!", null)).toBe(false);
    expect(verifyPassword("StrongPass123!", "plain-text")).toBe(false);
    expect(verifyPassword("StrongPass123!", "scrypt$abc$deadbeef")).toBe(false);
    expect(verifyPassword("", hashPassword("StrongPass123!"))).toBe(false);
  });
});
