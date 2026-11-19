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

  // Block administrative portal on the web client (strictly for Doctors & Organizations)
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const unauthorizedUrl = new URL("/unauthorized", request.url);
    unauthorizedUrl.searchParams.set("required", "doctor");
    unauthorizedUrl.searchParams.set("current", portalRole || "unauthenticated");
    return NextResponse.redirect(unauthorizedUrl);
  }

  // If user is already authenticated as doctor or org, prevent accessing guest auth routes
  // unless explicitly requesting to switch accounts (?switch=true)
  const isGuestAuthRoute =
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/doctor/signup" ||
    pathname === "/org/signup" ||
    pathname === "/organization/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";

  const isSwitchingAccount = request.nextUrl.searchParams.get("switch") === "true";

  if (isGuestAuthRoute && !isSwitchingAccount) {
    if (portalRole === "doctor") {
      return NextResponse.redirect(new URL("/doctor", request.url));
    }
    if (portalRole === "org") {
      return NextResponse.redirect(new URL("/org", request.url));
    }
  }

  if (isGuestAuthRoute && isSwitchingAccount) {
    const response = NextResponse.next();
    response.cookies.delete("portal_role");
    return response;
  }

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
    "/admin",
    "/admin/:path*",
    "/login",
    "/signup",
    "/doctor/signup",
    "/org/signup",
    "/organization/register",
    "/forgot-password",
    "/reset-password",
  ],
};
