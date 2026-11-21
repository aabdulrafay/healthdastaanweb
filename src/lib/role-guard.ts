import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { UserRole } from "@/types";
import { verifyAccessToken } from "@/lib/jwt-auth";

export interface CookieReader {
  get: (name: string) => { value: string } | undefined;
}

/**
 * Server-side layout guard enforcing Zero-Client-Trust.
 *
 * Verifies that the request carries a cryptographically valid, non-expired
 * backend access token (`hd_access_token`) and that its verified claims include
 * the required portal role.
 *
 * Never trusts unauthenticated client cookies or storage alone.
 */
export async function assertPortalRole(
  requiredRole: UserRole,
  cookieStoreOverride?: CookieReader
): Promise<void> {
  const cookieStore = cookieStoreOverride ?? (await cookies());
  const token = cookieStore.get("hd_access_token")?.value;

  if (!token) {
    // Unauthenticated access attempt: reject to login immediately
    redirect("/login");
  }

  let supplementaryRoles: string[] | undefined;
  const rawRoles = cookieStore.get("hd_user_roles")?.value;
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

  const verification = verifyAccessToken(token, supplementaryRoles);

  if (!verification.isValid || verification.isExpired) {
    // Expired or structurally malformed token
    redirect("/login");
  }

  if (!verification.verifiedRoles.includes(requiredRole)) {
    // Token is valid but user lacks the required role for this portal
    const currentActive = verification.verifiedRoles[0] || "unauthorized";
    redirect(
      `/unauthorized?required=${encodeURIComponent(requiredRole)}&current=${encodeURIComponent(
        currentActive
      )}`
    );
  }
}
