import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Shared role route guard.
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
  const portalRole = request.cookies.get("portal_role")?.value;

  // Keep onboarding URLs aligned with the workspace that owns each account type.
  if (pathname === "/doctor/signup") {
    return NextResponse.rewrite(new URL("/signup", request.url));
  }
  if (pathname === "/org/signup") {
    return NextResponse.rewrite(new URL("/organization/register", request.url));
  }

  // Protect /doctor portal
  if (pathname.startsWith("/doctor")) {
    if (portalRole !== "doctor") {
      const unauthorizedUrl = new URL("/unauthorized", request.url);
      unauthorizedUrl.searchParams.set("required", "doctor");
      unauthorizedUrl.searchParams.set("current", portalRole || "unauthenticated");
      return NextResponse.redirect(unauthorizedUrl);
    }
  }

  // Protect /org portal
  if (pathname.startsWith("/org")) {
    if (portalRole !== "org") {
      const unauthorizedUrl = new URL("/unauthorized", request.url);
      unauthorizedUrl.searchParams.set("required", "org");
      unauthorizedUrl.searchParams.set("current", portalRole || "unauthenticated");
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
  ],
};
