import { NextResponse, type NextRequest } from "next/server";
import { hasAuthSessionCookie, isProtectedAdminPath } from "@/lib/domain/auth";

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (!isProtectedAdminPath(pathname)) {
    return NextResponse.next();
  }

  const cookieNames = request.cookies.getAll().map((cookie) => cookie.name);
  if (!hasAuthSessionCookie(cookieNames)) {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  // Full cryptographic JWT verification & ADMIN role enforcement is executed
  // server-side in src/app/admin/(protected)/layout.tsx via requireAdmin().
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
