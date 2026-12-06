import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyServerAccessToken } from "@/lib/jwt-auth";

/**
 * Middleware enforcing Zero-Client-Trust across all routes.
 *
 * Verifies backend JWT tokens (`hd_access_token`) and live backend approval
 * status via `/v1/auth/me` before granting access to `/doctor` or `/org`.
 * Never trusts client-mutable cookies (`portal_role`, `hd_user_roles`).
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("hd_access_token")?.value;

  const isProtectedPortal =
    pathname === "/doctor" ||
    pathname.startsWith("/doctor/") ||
    pathname === "/org" ||
    pathname.startsWith("/org/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/");

  const isGuestAuthRoute =
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/doctor/signup" ||
    pathname === "/org/signup" ||
    pathname === "/organization/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";

  const isSwitchingAccount = request.nextUrl.searchParams.get("switch") === "true";

  // Keep onboarding URLs aligned with the workspace that owns each account type
  if (isGuestAuthRoute && isSwitchingAccount) {
    const response = NextResponse.next();
    response.cookies.delete("portal_role");
    response.cookies.delete("hd_access_token");
    response.cookies.delete("hd_user_roles");
    return response;
  }

  // Verify token only on protected or guest-redirect routes to avoid needless auth calls
  const auth =
    (isProtectedPortal || isGuestAuthRoute) && token
      ? await verifyServerAccessToken(token)
      : {
          isValid: false,
          isExpired: false,
          verifiedRoles: [] as string[],
          practitionerStatus: undefined as string | undefined,
        };

  // Block platform-administration portal on web client (managed via dedicated admin app)
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const unauthorizedUrl = new URL("/unauthorized", request.url);
    unauthorizedUrl.searchParams.set("required", "doctor");
    unauthorizedUrl.searchParams.set(
      "current",
      auth.verifiedRoles[0] || "unauthenticated"
    );
    return NextResponse.redirect(unauthorizedUrl);
  }

  if (isGuestAuthRoute && !isSwitchingAccount && auth.isValid && !auth.isExpired) {
    if (auth.verifiedRoles.includes("doctor")) {
      return NextResponse.redirect(new URL("/doctor", request.url));
    }
    if (auth.verifiedRoles.includes("org")) {
      return NextResponse.redirect(new URL("/org", request.url));
    }
  }

  if (pathname === "/doctor/signup") {
    return NextResponse.rewrite(new URL("/signup", request.url));
  }
  if (pathname === "/org/signup") {
    return NextResponse.rewrite(new URL("/organization/register", request.url));
  }

  if (pathname === "/doctor" || pathname.startsWith("/doctor/")) {
    if (!auth.isValid || auth.isExpired) {
      const loginUrl = new URL("/login", request.url);
      const response = NextResponse.redirect(loginUrl);
      if (token) {
        response.cookies.delete("hd_access_token");
        response.cookies.delete("portal_role");
        response.cookies.delete("hd_user_roles");
      }
      return response;
    }

    if (!auth.verifiedRoles.includes("doctor")) {
      const unauthorizedUrl = new URL("/unauthorized", request.url);
      unauthorizedUrl.searchParams.set("required", "doctor");
      if (
        auth.practitionerStatus === "pending" ||
        auth.practitionerStatus === "rejected"
      ) {
        unauthorizedUrl.searchParams.set("reason", "PRACTITIONER_NOT_APPROVED");
        unauthorizedUrl.searchParams.set("status", auth.practitionerStatus);
      }
      unauthorizedUrl.searchParams.set(
        "current",
        auth.verifiedRoles[0] || "unauthorized"
      );
      return NextResponse.redirect(unauthorizedUrl);
    }
  }

  if (pathname === "/org" || pathname.startsWith("/org/")) {
    if (!auth.isValid || auth.isExpired) {
      const loginUrl = new URL("/login?portal=org", request.url);
      const response = NextResponse.redirect(loginUrl);
      if (token) {
        response.cookies.delete("hd_access_token");
        response.cookies.delete("portal_role");
        response.cookies.delete("hd_user_roles");
      }
      return response;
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
