import { apiClient } from "@/lib/api-client";
import { UserRole, UserSession } from "@/types";
import { clearSession, getRefreshToken, saveSession, StoredUser } from "./session-store";
import { LoginFormData } from "./login-schema";

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: StoredUser;
}

export interface PractitionerRegistration {
  nationality_code: string;
  registrationCountry?: string;
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  gender?: string;
  registrationNumber: string;
  registrationAuthority?: string;
  category: string;
  qualification?: string;
  bio?: string;
  acceptedTerms: boolean;
}

export interface OrganizationRegistration {
  name: string;
  type_code: "hospital" | "clinic" | "laboratory" | "other";
  official_email: string;
  phone: string;
  address?: string;
  registration_number?: string;
  admin_full_name: string;
  admin_email: string;
  admin_phone?: string;
  admin_password: string;
  nationality_code: string;
}

function toUserSession(user: StoredUser): UserSession {
  const role: UserRole = user.roles.includes("practitioner")
    ? "doctor"
    : user.roles.includes("org_staff") || user.roles.includes("owner")
      ? "org"
      : (() => {
          throw new Error(
            "This account does not have a supported Doctor or Organization role."
          );
        })();
  return {
    id: user.id,
    email: user.email ?? "",
    name: user.fullName ?? user.email ?? "HealthDastaan user",
    role,
    roles: user.roles,
    organizationId: user.organizationId,
  };
}

export const authService = {
  async login(
    credentials: LoginFormData
  ): Promise<{ success: boolean; user?: UserSession; error?: string }> {
    const response = await apiClient<AuthResponse>("/v1/auth/login", {
      method: "POST",
      body: {
        identifier: credentials.email,
        password: credentials.password,
        platform: "web",
      },
    });
    saveSession(response);
    return { success: true, user: toUserSession(response.user) };
  },

  async registerPractitioner(data: PractitionerRegistration) {
    return apiClient<{ userId: string; roles: string[]; message: string }>(
      "/v1/auth/register/practitioner",
      { method: "POST", body: data }
    );
  },

  async registerOrganization(data: OrganizationRegistration) {
    return apiClient<{
      organization: { id: string; status: string; name: string };
      message: string;
    }>("/v1/organizations/register", { method: "POST", body: data });
  },

  async verifyOtp(
    userId: string,
    code: string,
    purpose: "verify_account" | "reset_password"
  ) {
    return apiClient<{ message: string }>("/v1/auth/verify-otp", {
      method: "POST",
      body: { userId, code, purpose },
    });
  },

  async forgotPassword(identifier: string) {
    return apiClient<{ message: string }>("/v1/auth/forgot-password", {
      method: "POST",
      body: { identifier },
    });
  },

  async resetPassword(userId: string, code: string, newPassword: string) {
    return apiClient<{ message: string }>("/v1/auth/reset-password", {
      method: "POST",
      body: { userId, code, newPassword },
    });
  },

  async me() {
    return apiClient<StoredUser>("/v1/auth/me");
  },

  async logout() {
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      await apiClient("/v1/auth/logout", {
        method: "POST",
        body: { refreshToken },
      }).catch(() => undefined);
    }
    clearSession();
  },

  setPortalRole(role: UserRole): void {
    if (typeof document !== "undefined") {
      document.cookie = `portal_role=${role}; path=/; max-age=604800; SameSite=Lax`;
    }
  },
};
