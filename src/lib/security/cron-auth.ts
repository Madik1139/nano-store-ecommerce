import { createHash, timingSafeEqual } from "crypto";

function sha256Buffer(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function verifyCronBearerToken(
  authorizationHeader: string | null | undefined,
  expectedSecret: string | undefined = process.env.CRON_SECRET
): boolean {
  const secret = expectedSecret?.trim();
  if (!secret || !authorizationHeader) {
    return false;
  }

  const trimmed = authorizationHeader.trim();
  if (!trimmed.toLowerCase().startsWith("bearer ")) {
    return false;
  }

  const providedToken = trimmed.slice(7).trim();
  if (!providedToken) {
    return false;
  }

  // Compare equal-length SHA-256 digests so timingSafeEqual never leaks secret length
  return timingSafeEqual(sha256Buffer(providedToken), sha256Buffer(secret));
}
