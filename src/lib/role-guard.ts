import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { UserRole } from "@/types";

/**
 * Server-side layout check for the role selected by the live authenticated session.
 *
 * IMPORTANT ARCHITECTURAL NOTE:
 * This layout check and the corresponding middleware check are for UI navigation
 * convenience ONLY. The NestJS backend is the sole source of truth and enforces
 * cryptographic authentication, role authorizations, and patient consent contracts
 * on every single API request.
 */
export async function assertPortalRole(requiredRole: UserRole): Promise<void> {
  const cookieStore = await cookies();
  const currentRole = cookieStore.get("portal_role")?.value;

  if (currentRole !== requiredRole) {
    redirect(
      `/unauthorized?required=${encodeURIComponent(requiredRole)}&current=${encodeURIComponent(
        currentRole || "unauthenticated"
      )}`
    );
  }
}
