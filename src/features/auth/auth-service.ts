import { apiClient } from "@/lib/api-client";
import { UserRole, UserSession } from "@/types";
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
  organizations: unknown[] = []
): UserRole[] {
  const result: UserRole[] = [];
  const rolesSet = new Set(roles.map((r) => r.toLowerCase()));

  // Doctor check
  if (rolesSet.has("practitioner") || rolesSet.has("doctor")) {
    result.push("doctor");
  }

  // Organization check
  const hasOrgRole =
    rolesSet.has("org_staff") ||
    rolesSet.has("org_owner") ||
    rolesSet.has("owner") ||
    rolesSet.has("admin") ||
    rolesSet.has("organization") ||
    organizations.length > 0;

  if (hasOrgRole && !result.includes("org")) {
    result.push("org");
  }

  return result;
}

export function toUserSession(user: StoredUser): UserSession {
  const availableRoles = resolveUserRoles(user.roles, user.organizations ?? []);

  if (availableRoles.length === 0) {
    throw new Error(
      "This account does not have an active Doctor or Organization access role."
    );
  }

  // Default to doctor if available, otherwise org
  const primaryRole: UserRole = availableRoles.includes("doctor") ? "doctor" : "org";

  const primaryOrgId = user.organizationId ?? user.organizations?.[0]?.id;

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
    const availableRoles = resolveUserRoles(userRoles, response.user.organizations ?? []);

    // Patient check: If user does not have doctor or organization roles, check if patient
    if (availableRoles.length === 0) {
      clearSession();
      authService.clearPortalRole();

      const isPatient = userRoles.map((r) => r.toLowerCase()).includes("patient");
      if (isPatient) {
        return {
          success: false,
          isPatientOnly: true,
          error:
            "Patient accounts access their health records and mental health tools via our mobile app. The web portal is reserved exclusively for Doctors, Specialists, and Healthcare Facilities.",
        };
      }

      return {
        success: false,
        error: "This account does not have an active Doctor or Organization access role.",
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

  async resetPassword(userId: string, code: string, newPassword: string) {
    const payload: ResetPasswordRequestDto = {
      userId: userId.trim(),
      code: code.trim(),
      newPassword,
    };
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
    if (refreshToken) {
      await apiClient<LogoutResponseDto>("/v1/auth/logout", {
        method: "POST",
        body: { refreshToken },
      }).catch(() => undefined);
    }
    clearSession();
    authService.clearPortalRole();
  },

  getStoredUser(): StoredUser | undefined {
    return getStoredUser();
  },

  getPortalRole(): UserRole | null {
    if (typeof document === "undefined") return null;
    const cookie = document.cookie
      .split("; ")
      .find((row) => row.startsWith("portal_role="))
      ?.split("=")[1];
    if (cookie === "doctor" || cookie === "org") {
      return cookie as UserRole;
    }
    const user = getStoredUser();
    if (user) {
      const roles = resolveUserRoles(user.roles, user.organizations ?? []);
      return roles[0] ?? null;
    }
    return null;
  },

  isAuthenticated(): boolean {
    const role = authService.getPortalRole();
    const token = getAccessToken();
    const user = getStoredUser();
    return Boolean(role && (token || user));
  },

  setPortalRole(role: UserRole): void {
    if (typeof document !== "undefined") {
      document.cookie = `portal_role=${role}; path=/; max-age=604800; SameSite=Lax`;
      notifyAuthChange();
    }
  },

  clearPortalRole(): void {
    if (typeof document !== "undefined") {
      document.cookie = "portal_role=; path=/; max-age=0; SameSite=Lax";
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
