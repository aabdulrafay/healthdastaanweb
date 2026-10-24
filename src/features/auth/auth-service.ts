import { UserRole, UserSession } from "@/types";
import { LoginFormData } from "./login-schema";

export interface LoginResult {
  success: boolean;
  user?: UserSession;
  token?: string;
  error?: string;
}

/**
 * HealthDastaan Authentication Service Stub
 *
 * IMPORTANT SECURITY NOTE:
 * This is an initial setup stub. Real authentication, session verification,
 * and role-based consent enforcement are strictly validated by the NestJS backend
 * (/v1/auth/login) on every API request.
 */
export const authService = {
  /**
   * TODO: Connect to backend POST /v1/auth/login when auth module is implemented.
   * Expected payload: { email, password }
   * Expected response: { accessToken, user: { id, email, role, ... } }
   */
  async login(credentials: LoginFormData): Promise<LoginResult> {
    // Simulated latency
    await new Promise((resolve) => setTimeout(resolve, 400));

    // TODO: Replace this stub with real apiClient.post<LoginResponse>('/v1/auth/login', credentials)
    console.info(
      "[AuthService Stub] Login requested for:",
      credentials.email,
      "TODO: Connect to NestJS /v1/auth/login"
    );

    // Provide a mocked doctor session for initial developer verification
    const mockRole: UserRole = credentials.email.includes("admin")
      ? "admin"
      : credentials.email.includes("org")
        ? "org"
        : "doctor";

    return {
      success: true,
      token: "mock-jwt-token-initial-setup-only",
      user: {
        id: "usr_mock_123",
        email: credentials.email,
        name: "Dr. Developer (Mock)",
        role: mockRole,
      },
    };
  },

  /**
   * Dev-only helper: writes mock_role cookie for local UI portal testing.
   */
  setDevMockRole(role: UserRole): void {
    if (typeof document !== "undefined") {
      document.cookie = `mock_role=${role}; path=/; max-age=86400; SameSite=Lax`;
    }
  },

  /**
   * Dev-only helper: clears mock_role cookie.
   */
  clearDevMockRole(): void {
    if (typeof document !== "undefined") {
      document.cookie = "mock_role=; path=/; max-age=0; SameSite=Lax";
    }
  },
};
