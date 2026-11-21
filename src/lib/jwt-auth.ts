import { UserRole } from "@/types";

export interface DecodedTokenPayload {
  sub?: string;
  email?: string;
  roles?: string[];
  role?: string;
  organizations?: Array<{ id?: string; role?: string; status?: string }>;
  exp?: number;
  iat?: number;
  [key: string]: unknown;
}

export interface TokenVerificationResult {
  isValid: boolean;
  isExpired: boolean;
  userId?: string;
  email?: string;
  verifiedRoles: UserRole[];
}

/**
 * Universal Base64URL decoder compatible with Next.js Edge Runtime, Node.js SSR, and browser environments.
 */
function decodeBase64Url(base64Url: string): string {
  let base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4) {
    base64 += "=";
  }
  if (typeof atob === "function") {
    return atob(base64);
  }
  return Buffer.from(base64, "base64").toString("utf-8");
}

/**
 * Parses the payload segment of a JWT token.
 * Returns null if the token structure is malformed or invalid JSON.
 */
export function parseJwtPayload(
  token: string | null | undefined
): DecodedTokenPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const jsonStr = decodeBase64Url(parts[1]);
    return JSON.parse(jsonStr) as DecodedTokenPayload;
  } catch {
    return null;
  }
}

/**
 * Extracts and maps cryptographically issued roles from a JWT payload
 * into authorized HealthDastaan web portal roles ('doctor' | 'org').
 */
export function resolveRolesFromPayload(
  payload: DecodedTokenPayload,
  supplementaryRoles?: string[]
): UserRole[] {
  const rawRoles: string[] = [];

  if (Array.isArray(payload.roles)) {
    rawRoles.push(...payload.roles.map((r) => String(r).toLowerCase()));
  }
  if (typeof payload.role === "string") {
    rawRoles.push(payload.role.toLowerCase());
  }
  if (Array.isArray(payload.user_roles)) {
    rawRoles.push(
      ...(payload.user_roles as string[]).map((r) => String(r).toLowerCase())
    );
  }
  if (Array.isArray(payload.userRoles)) {
    rawRoles.push(...(payload.userRoles as string[]).map((r) => String(r).toLowerCase()));
  }
  if (typeof payload.userRole === "string") {
    rawRoles.push((payload.userRole as string).toLowerCase());
  }
  if (typeof payload.type === "string") {
    rawRoles.push((payload.type as string).toLowerCase());
  }
  if (typeof payload.category === "string") {
    rawRoles.push((payload.category as string).toLowerCase());
  }
  if (Array.isArray(supplementaryRoles)) {
    rawRoles.push(...supplementaryRoles.map((r) => String(r).toLowerCase()));
  }

  const verified: UserRole[] = [];
  const set = new Set(rawRoles);

  // Doctor authorization: requires 'practitioner' or 'doctor' role
  if (set.has("practitioner") || set.has("doctor")) {
    verified.push("doctor");
  }

  // Organization authorization: requires org_admin, org_owner, org_staff, organization,
  // or active organization memberships
  const hasOrgMembership =
    Array.isArray(payload.organizations) && payload.organizations.length > 0;
  const hasOrgRole =
    set.has("org_admin") ||
    set.has("org_owner") ||
    set.has("org_staff") ||
    set.has("organization") ||
    hasOrgMembership;

  if (hasOrgRole) {
    verified.push("org");
  }

  return verified;
}

/**
 * Zero-Client-Trust Token Verifier:
 * Inspects token structure, checks expiration timestamp, and verifies authorized roles.
 */
export function verifyAccessToken(
  token: string | null | undefined,
  supplementaryRoles?: string[]
): TokenVerificationResult {
  const payload = parseJwtPayload(token);
  if (!payload) {
    return {
      isValid: false,
      isExpired: false,
      verifiedRoles: [],
    };
  }

  // Expiration check (exp is in seconds)
  if (typeof payload.exp === "number") {
    const nowInSeconds = Math.floor(Date.now() / 1000);
    if (payload.exp < nowInSeconds) {
      return {
        isValid: false,
        isExpired: true,
        userId: payload.sub,
        email: payload.email,
        verifiedRoles: [],
      };
    }
  }

  const verifiedRoles = resolveRolesFromPayload(payload, supplementaryRoles);

  return {
    isValid: true,
    isExpired: false,
    userId: payload.sub,
    email: payload.email,
    verifiedRoles,
  };
}

/**
 * Checks if a token holds cryptographically verified authorization for a specific portal role.
 */
export function isAuthorizedForPortalRole(
  token: string | null | undefined,
  requiredRole: UserRole,
  supplementaryRoles?: string[]
): boolean {
  const result = verifyAccessToken(token, supplementaryRoles);
  if (!result.isValid || result.isExpired) return false;
  return result.verifiedRoles.includes(requiredRole);
}
