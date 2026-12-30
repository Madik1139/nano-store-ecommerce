import { describe, expect, it } from "vitest";
import {
  hasAuthSessionCookie,
  isAdminLoginPath,
  isAdminRole,
  isProtectedAdminPath,
  sanitizeRedirectPath,
} from "@/lib/domain/auth";

describe("auth domain helpers", () => {
  it("identifies ADMIN role strictly", () => {
    expect(isAdminRole("ADMIN")).toBe(true);
    expect(isAdminRole("CUSTOMER")).toBe(false);
    expect(isAdminRole(null)).toBe(false);
    expect(isAdminRole(undefined)).toBe(false);
    expect(isAdminRole("admin")).toBe(false);
  });

  it("distinguishes admin login path from protected admin routes", () => {
    expect(isAdminLoginPath("/admin/login")).toBe(true);
    expect(isAdminLoginPath("/admin/login/reset")).toBe(true);
    expect(isProtectedAdminPath("/admin/login")).toBe(false);
    expect(isProtectedAdminPath("/admin")).toBe(true);
    expect(isProtectedAdminPath("/admin/produk")).toBe(true);
    expect(isProtectedAdminPath("/katalog")).toBe(false);
  });

  it("detects Auth.js v5 session cookies including secure and chunked variants", () => {
    expect(hasAuthSessionCookie([])).toBe(false);
    expect(hasAuthSessionCookie(["theme", "cart"])).toBe(false);
    expect(hasAuthSessionCookie(["authjs.session-token"])).toBe(true);
    expect(hasAuthSessionCookie(["__Secure-authjs.session-token"])).toBe(true);
    expect(hasAuthSessionCookie(["__Secure-authjs.session-token.0"])).toBe(true);
  });

  it("prevents open redirects while allowing safe relative paths", () => {
    expect(sanitizeRedirectPath("/admin/pesanan", "/admin")).toBe("/admin/pesanan");
    expect(sanitizeRedirectPath("https://evil.example", "/admin")).toBe("/admin");
    expect(sanitizeRedirectPath("//evil.example", "/admin")).toBe("/admin");
    expect(sanitizeRedirectPath("/admin\\evil", "/admin")).toBe("/admin");
    expect(sanitizeRedirectPath(null, "/admin")).toBe("/admin");
  });
});
