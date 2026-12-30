import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

const SCRYPT_KEY_LENGTH = 64;
const SCRYPT_PREFIX = "scrypt";

export function hashPassword(plainPassword: string): string {
  if (!plainPassword || plainPassword.length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }
  const saltHex = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(plainPassword, saltHex, SCRYPT_KEY_LENGTH).toString("hex");
  return `${SCRYPT_PREFIX}$${saltHex}$${derivedKey}`;
}

export function verifyPassword(
  plainPassword: string,
  storedHash: string | null | undefined
): boolean {
  if (!plainPassword || !storedHash) {
    return false;
  }

  const parts = storedHash.split("$");
  if (parts.length !== 3) {
    return false;
  }

  const [prefix, saltHex, expectedHex] = parts;
  if (prefix !== SCRYPT_PREFIX || !saltHex || !expectedHex) {
    return false;
  }

  try {
    const expectedBuffer = Buffer.from(expectedHex, "hex");
    if (expectedBuffer.length !== SCRYPT_KEY_LENGTH) {
      return false;
    }
    const derivedBuffer = scryptSync(plainPassword, saltHex, SCRYPT_KEY_LENGTH);
    return timingSafeEqual(derivedBuffer, expectedBuffer);
  } catch {
    return false;
  }
}
