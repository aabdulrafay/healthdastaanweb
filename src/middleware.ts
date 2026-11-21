import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyAccessToken } from "@/lib/jwt-auth";

/**
 * Edge Middleware enforcing Zero-Client-Trust across all routes.
 *
 * Verifies backend cryptographic JWT tokens (`hd_access_token`) before
 * granting access to protected clinician or organization workspaces.
 *
 * Tampering with `portal_role` in browser storage or cookies without a
 * corresponding valid backend token is strictly rejected.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("hd_access_token")?.value;

  let supplementaryRoles: string[] | undefined;
  const rawRoles = request.cookies.get("hd_user_roles")?.value;
  if (rawRoles) {
    try {
      const parsed = JSON.parse(decodeURIComponent(rawRoles));
      if (Array.isArray(parsed)) {
        supplementaryRoles = parsed;
      }
    } catch {
      // ignore
    }
  }

  const auth = verifyAccessToken(token, supplementaryRoles);

  // Block platform-administration portal on web client (managed via internal infra)
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const unauthorizedUrl = new URL("/unauthorized", request.url);
    unauthorizedUrl.searchParams.set("required", "doctor");
    unauthorizedUrl.searchParams.set(
      "current",
      auth.verifiedRoles[0] || "unauthenticated"
    );
    return NextResponse.redirect(unauthorizedUrl);
  }

  // Guest authentication routes
  const isGuestAuthRoute =
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/doctor/signup" ||
    pathname === "/org/signup" ||
    pathname === "/organization/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";

  const isSwitchingAccount = request.nextUrl.searchParams.get("switch") === "true";

  if (isGuestAuthRoute && !isSwitchingAccount && auth.isValid && !auth.isExpired) {
    if (auth.verifiedRoles.includes("doctor")) {
      return NextResponse.redirect(new URL("/doctor", request.url));
    }
    if (auth.verifiedRoles.includes("org")) {
      return NextResponse.redirect(new URL("/org", request.url));
    }
  }

  if (isGuestAuthRoute && isSwitchingAccount) {
    const response = NextResponse.next();
    response.cookies.delete("portal_role");
    response.cookies.delete("hd_access_token");
    response.cookies.delete("hd_user_roles");
    return response;
  }

  // Keep onboarding URLs aligned with the workspace that owns each account type
  if (pathname === "/doctor/signup") {
    return NextResponse.rewrite(new URL("/signup", request.url));
  }
  if (pathname === "/org/signup") {
    return NextResponse.rewrite(new URL("/organization/register", request.url));
  }

  // Zero-Client-Trust protection for /doctor portal
  if (pathname === "/doctor" || pathname.startsWith("/doctor/")) {
    if (!auth.isValid || auth.isExpired) {
      const loginUrl = new URL("/login", request.url);
      return NextResponse.redirect(loginUrl);
    }

    if (!auth.verifiedRoles.includes("doctor")) {
      const unauthorizedUrl = new URL("/unauthorized", request.url);
      unauthorizedUrl.searchParams.set("required", "doctor");
      unauthorizedUrl.searchParams.set(
        "current",
        auth.verifiedRoles[0] || "unauthorized"
      );
      return NextResponse.redirect(unauthorizedUrl);
    }
  }

  // Zero-Client-Trust protection for /org portal
  if (pathname === "/org" || pathname.startsWith("/org/")) {
    if (!auth.isValid || auth.isExpired) {
      const loginUrl = new URL("/login", request.url);
      return NextResponse.redirect(loginUrl);
    }

    if (!auth.verifiedRoles.includes("org")) {
      const unauthorizedUrl = new URL("/unauthorized", request.url);
      unauthorizedUrl.searchParams.set("required", "org");
      unauthorizedUrl.searchParams.set(
        "current",
        auth.verifiedRoles[0] || "unauthorized"
      );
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
