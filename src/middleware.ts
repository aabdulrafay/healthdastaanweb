import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Shared Role-Guard Middleware (Stub)
 *
 * IMPORTANT SECURITY & ARCHITECTURAL NOTE:
 * This middleware and the layout guards are provided for UI navigation convenience ONLY.
 * The browser hiding a menu or redirecting is merely a UX aid.
 * The NestJS backend (at /v1, api.healthdastaan.com) is the single source of truth
 * and strictly verifies cryptographically signed tokens, user roles, and patient consent
 * on every single API request.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const mockRoleCookie = request.cookies.get("mock_role")?.value;

  // Protect /doctor portal
  if (pathname.startsWith("/doctor")) {
    if (mockRoleCookie !== "doctor") {
      const unauthorizedUrl = new URL("/unauthorized", request.url);
      unauthorizedUrl.searchParams.set("required", "doctor");
      unauthorizedUrl.searchParams.set("current", mockRoleCookie || "unauthenticated");
      return NextResponse.redirect(unauthorizedUrl);
    }
  }

  // Protect /org portal
  if (pathname.startsWith("/org")) {
    if (mockRoleCookie !== "org") {
      const unauthorizedUrl = new URL("/unauthorized", request.url);
      unauthorizedUrl.searchParams.set("required", "org");
      unauthorizedUrl.searchParams.set("current", mockRoleCookie || "unauthenticated");
      return NextResponse.redirect(unauthorizedUrl);
    }
  }

  // Protect /admin portal
  if (pathname.startsWith("/admin")) {
    if (mockRoleCookie !== "admin") {
      const unauthorizedUrl = new URL("/unauthorized", request.url);
      unauthorizedUrl.searchParams.set("required", "admin");
      unauthorizedUrl.searchParams.set("current", mockRoleCookie || "unauthenticated");
      return NextResponse.redirect(unauthorizedUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/doctor",
    "/doctor/:path*",
    "/org",
    "/org/:path*",
    "/admin",
    "/admin/:path*",
  ],
};
