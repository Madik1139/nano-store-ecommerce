// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { middleware } from "@/middleware";

describe("admin route protection middleware", () => {
  it("redirects unauthenticated visitors on /admin to /admin/login with callbackUrl", () => {
    const request = new NextRequest("http://localhost:3000/admin/produk?page=2");
    const response = middleware(request);

    expect(response.status).toBe(307);
    const location = response.headers.get("location");
    expect(location).toBe(
      "http://localhost:3000/admin/login?callbackUrl=%2Fadmin%2Fproduk%3Fpage%3D2"
    );
  });

  it("allows /admin/login without session cookie", () => {
    const request = new NextRequest("http://localhost:3000/admin/login");
    const response = middleware(request);

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });

  it("passes requests with Auth.js session cookie through to server-side requireAdmin guard", () => {
    const request = new NextRequest("http://localhost:3000/admin", {
      headers: {
        cookie: "authjs.session-token=dummy-token",
      },
    });
    const response = middleware(request);

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });
});
