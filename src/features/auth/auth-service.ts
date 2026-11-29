import { apiClient } from "@/lib/api-client";
import { UserRole, UserSession } from "@/types";
import { verifyAccessToken } from "@/lib/jwt-auth";
import {
  clearSession,
  getAccessToken,
  getRefreshToken,
  getStoredUser,
  notifyAuthChange,
  saveSession,
  subscribeAuth,
  StoredUser,
} from "./session-store";
import type {
  LoginRequestDto,
  LoginResponseDto,
  PractitionerRegisterRequestDto,
  PractitionerRegisterResponseDto,
  OrganizationRegisterRequestDto,
  OrganizationRegisterResponseDto,
  VerifyOtpRequestDto,
  VerifyOtpResponseDto,
  ForgotPasswordRequestDto,
  ForgotPasswordResponseDto,
  ResetPasswordRequestDto,
  ResetPasswordResponseDto,
  LogoutResponseDto,
} from "./auth-contracts";
import { LoginFormData } from "./login-schema";

export { subscribeAuth, notifyAuthChange };
export type {
  PractitionerRegisterRequestDto as PractitionerRegistration,
  OrganizationRegisterRequestDto as OrganizationRegistration,
};

export type AuthResponse = LoginResponseDto;

export interface LoginResult {
  success: boolean;
  user?: UserSession;
  isPatientOnly?: boolean;
  error?: string;
}

export function resolveUserRoles(
  roles: string[] = [],
  organizations: Array<{ id?: string; name?: string; status?: string }> = [],
  practitioner?: { verified?: boolean; verificationStatus?: string } | null
): UserRole[] {
  const result: UserRole[] = [];
  const rolesSet = new Set(roles.map((r) => r.toLowerCase()));

  // Doctor check: requires backend practitioner/doctor role AND (when supplied) approved practitioner status
  const practitionerApproved =
    !practitioner ||
    (practitioner.verified === true && practitioner.verificationStatus === "approved");
  if ((rolesSet.has("practitioner") || rolesSet.has("doctor")) && practitionerApproved) {
    result.push("doctor");
  }

  // Organization check: requires verified org membership OR backend-issued org role
  const hasVerifiedOrg = organizations.some((o) => o?.status === "verified");
  const hasOrgRole =
    rolesSet.has("org_staff") ||
    rolesSet.has("org_owner") ||
    rolesSet.has("org_admin") ||
    rolesSet.has("organization") ||
    hasVerifiedOrg;

  if (hasOrgRole && !result.includes("org")) {
    result.push("org");
  }

  return result;
}

export function toUserSession(user: StoredUser): UserSession {
  const availableRoles = resolveUserRoles(
    user.roles,
    user.organizations ?? [],
    user.practitioner
  );

  if (availableRoles.length === 0) {
    throw new Error(
      "This account does not have an active Doctor or Organization access role."
    );
  }

  // Default to doctor if available, otherwise org
  const primaryRole: UserRole = availableRoles.includes("doctor") ? "doctor" : "org";

  const verifiedOrgs = (user.organizations ?? []).filter((o) => o.status === "verified");
  const primaryOrgId =
    user.organizationId ?? verifiedOrgs[0]?.id ?? user.organizations?.[0]?.id;

  return {
    id: user.id,
    email: user.email ?? "",
    name: user.fullName ?? user.email ?? "HealthDastaan User",
    role: primaryRole,
    roles: user.roles,
    availableRoles,
    organizationId: primaryOrgId,
  };
}

export const authService = {
  async login(credentials: LoginFormData): Promise<LoginResult> {
    const payload: LoginRequestDto = {
      identifier: credentials.email.trim(),
      password: credentials.password,
      platform: "web",
    };

    const response = await apiClient<LoginResponseDto>("/v1/auth/login", {
      method: "POST",
      body: payload,
    });

    const userRoles = response.user.roles || [];
    const availableRoles = resolveUserRoles(
      userRoles,
      response.user.organizations ?? [],
      response.user.practitioner
    );

    // Check why user lacks web portal roles
    if (availableRoles.length === 0) {
      clearSession();
      authService.clearPortalRole();

      if (response.user.practitioner) {
        if (response.user.practitioner.verificationStatus === "rejected") {
          return {
            success: false,
            error:
              "Your practitioner application was rejected by an administrator. Please contact support for details.",
          };
        }
        return {
          success: false,
          error:
            "Your practitioner credentials are still pending administrator verification and approval.",
        };
      }

      const orgs = response.user.organizations ?? [];
      if (orgs.length > 0 && !orgs.some((o) => o.status === "verified")) {
        const hasPendingOrg = orgs.some((o) => o.status === "pending");
        return {
          success: false,
          error: hasPendingOrg
            ? "Your healthcare organization is pending administrator verification and approval."
            : "Your healthcare organization access has been suspended or rejected by an administrator.",
        };
      }

      const rolesLower = userRoles.map((r) => r.toLowerCase());
      const isPatient = rolesLower.includes("patient");
      if (isPatient) {
        return {
          success: false,
          isPatientOnly: true,
          error:
            "Patient accounts access their health records and mental health tools via our mobile app. The web portal is reserved exclusively for Doctors, Specialists, and Healthcare Facilities.",
        };
      }

      const isAdmin =
        rolesLower.includes("admin") ||
        rolesLower.includes("super_admin") ||
        rolesLower.includes("superadmin");
      if (isAdmin) {
        return {
          success: false,
          error:
            "System administration is managed via dedicated infrastructure. HealthDastaan Web is reserved exclusively for Doctors and Healthcare Facilities.",
        };
      }

      return {
        success: false,
        error:
          "This account does not have an active Doctor or Organization access role on HealthDastaan Web.",
      };
    }

    saveSession(response);
    const session = toUserSession(response.user);
    authService.setPortalRole(session.role);

    return { success: true, user: session };
  },

  async registerPractitioner(data: PractitionerRegisterRequestDto) {
    return apiClient<PractitionerRegisterResponseDto>("/v1/auth/register/practitioner", {
      method: "POST",
      body: data,
    });
  },

  async registerOrganization(data: OrganizationRegisterRequestDto) {
    return apiClient<OrganizationRegisterResponseDto>("/v1/organizations/register", {
      method: "POST",
      body: data,
    });
  },

  async verifyOtp(
    userId: string,
    code: string,
    purpose: "verify_account" | "reset_password"
  ) {
    const payload: VerifyOtpRequestDto = {
      userId: userId.trim(),
      code: code.trim(),
      purpose,
    };
    return apiClient<VerifyOtpResponseDto>("/v1/auth/verify-otp", {
      method: "POST",
      body: payload,
    });
  },

  async forgotPassword(identifier: string) {
    const payload: ForgotPasswordRequestDto = {
      identifier: identifier.trim(),
    };
    return apiClient<ForgotPasswordResponseDto>("/v1/auth/forgot-password", {
      method: "POST",
      body: payload,
    });
  },

  async resetPassword(
    userId?: string,
    code: string = "",
    newPassword: string = "",
    identifier?: string
  ) {
    const payload: ResetPasswordRequestDto = {
      code: code.trim(),
      newPassword,
    };

    if (userId && userId.trim() && userId !== "00000000-0000-0000-0000-000000000000") {
      payload.userId = userId.trim();
    }

    if (identifier && identifier.trim()) {
      payload.identifier = identifier.trim();
    }

    return apiClient<ResetPasswordResponseDto>("/v1/auth/reset-password", {
      method: "POST",
      body: payload,
    });
  },

  async me(): Promise<StoredUser> {
    return apiClient<StoredUser>("/v1/auth/me");
  },

  async logout(): Promise<void> {
    const refreshToken = getRefreshToken();
    const accessToken = getAccessToken();
    if (refreshToken) {
      await apiClient<LogoutResponseDto>("/v1/auth/logout", {
        method: "POST",
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
        body: { refreshToken },
      }).catch((error) => {
        // Backend revocation warning should not halt local session destruction
        console.warn("Backend token revocation notice:", error);
      });
    }
    clearSession();
    authService.clearPortalRole();
  },

  getStoredUser(): StoredUser | undefined {
    return getStoredUser();
  },

  getPortalRole(): UserRole | null {
    if (typeof document === "undefined") return null;

    // Zero-Client-Trust: Always verify backend cryptographic token before honoring any role hint
    const token =
      getAccessToken() ||
      document.cookie
        .split("; ")
        .find((row) => row.startsWith("hd_access_token="))
        ?.split("=")[1];

    if (!token) {
      // No token present - immediately strip any spoofed portal_role cookie
      const rawCookie = document.cookie
        .split("; ")
        .find((row) => row.startsWith("portal_role="));
      if (rawCookie) {
        document.cookie = "portal_role=; path=/; max-age=0; SameSite=Lax";
      }
      return null;
    }

    const verification = verifyAccessToken(token);
    if (
      !verification.isValid ||
      verification.isExpired ||
      verification.verifiedRoles.length === 0
    ) {
      return null;
    }

    // If a portal_role cookie exists, honor it ONLY if it is among verifiedRoles
    const cookieRole = document.cookie
      .split("; ")
      .find((row) => row.startsWith("portal_role="))
      ?.split("=")[1] as UserRole | undefined;

    if (cookieRole && verification.verifiedRoles.includes(cookieRole)) {
      return cookieRole;
    }

    // Fallback to the first cryptographically verified role
    return verification.verifiedRoles[0] ?? null;
  },

  isAuthenticated(): boolean {
    return Boolean(authService.getPortalRole());
  },

  setPortalRole(role: UserRole): void {
    if (typeof document !== "undefined") {
      const isHttps =
        typeof window !== "undefined" && window.location.protocol === "https:";
      const sec = isHttps ? "; Secure; SameSite=Lax" : "; SameSite=Lax";
      document.cookie = `portal_role=${role}; path=/; max-age=604800${sec}`;
      notifyAuthChange();
    }
  },

  clearPortalRole(): void {
    if (typeof document !== "undefined") {
      const isHttps =
        typeof window !== "undefined" && window.location.protocol === "https:";
      const sec = isHttps ? "; Secure; SameSite=Lax" : "; SameSite=Lax";
      document.cookie = `portal_role=; path=/; max-age=0${sec}`;
      document.cookie = `hd_access_token=; path=/; max-age=0${sec}`;
      document.cookie = `hd_user_roles=; path=/; max-age=0${sec}`;
      notifyAuthChange();
    }
  },

  switchPortalRole(role: UserRole, navigate?: (path: string) => void): void {
    authService.setPortalRole(role);
    if (navigate) {
      navigate(`/${role}`);
    }
  },
};
