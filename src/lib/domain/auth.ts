export type UserRole = "CUSTOMER" | "ADMIN";

export const AUTH_SESSION_COOKIE_NAMES = [
  "authjs.session-token",
  "__Secure-authjs.session-token",
  "authjs.session-token.0",
  "__Secure-authjs.session-token.0",
] as const;

export function isAdminRole(role: string | null | undefined): role is "ADMIN" {
  return role === "ADMIN";
}

export function isAdminLoginPath(pathname: string): boolean {
  return pathname === "/admin/login" || pathname.startsWith("/admin/login/");
}

export function isProtectedAdminPath(pathname: string): boolean {
  return (
    (pathname === "/admin" || pathname.startsWith("/admin/")) &&
    !isAdminLoginPath(pathname)
  );
}

export function hasAuthSessionCookie(cookieNames: Iterable<string>): boolean {
  const allowed = new Set<string>(AUTH_SESSION_COOKIE_NAMES);
  for (const name of cookieNames) {
    if (allowed.has(name)) {
      return true;
    }
  }
  return false;
}

export function sanitizeRedirectPath(
  rawPath: string | null | undefined,
  fallback: string
): string {
  if (!rawPath) return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  return trimmed;
}
