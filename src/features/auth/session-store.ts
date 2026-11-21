import { getApiBaseUrl } from "@/lib/config";
import type { AuthUserDto } from "./auth-contracts";

export interface StoredUser extends AuthUserDto {
  profileId?: string;
  organizationId?: string;
}

export interface StoredSession {
  accessToken: string;
  refreshToken: string;
  user?: StoredUser;
}

const SESSION_KEY = "healthdastaan-session";
let memorySession: StoredSession | null = null;
let refreshPromise: Promise<boolean> | null = null;

function readSession(): StoredSession | null {
  if (memorySession) return memorySession;
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    memorySession = JSON.parse(raw) as StoredSession;
    return memorySession;
  } catch {
    window.sessionStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function getAccessToken(): string | null {
  return readSession()?.accessToken ?? null;
}

export function getRefreshToken(): string | null {
  return readSession()?.refreshToken ?? null;
}

export function getStoredUser(): StoredUser | undefined {
  return readSession()?.user;
}

export function notifyAuthChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("healthdastaan-auth-changed"));
  }
}

export function subscribeAuth(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener("healthdastaan-auth-changed", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("healthdastaan-auth-changed", callback);
  };
}

function getCookieSecurityFlags(): string {
  if (typeof window !== "undefined" && window.location.protocol === "https:") {
    return "; Secure; SameSite=Lax";
  }
  return "; SameSite=Lax";
}

export function saveSession(session: StoredSession): void {
  memorySession = session;
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    const sec = getCookieSecurityFlags();
    if (session.accessToken) {
      document.cookie = `hd_access_token=${session.accessToken}; path=/; max-age=604800${sec}`;
    }
    if (session.user?.roles && Array.isArray(session.user.roles)) {
      document.cookie = `hd_user_roles=${encodeURIComponent(JSON.stringify(session.user.roles))}; path=/; max-age=604800${sec}`;
    }
    notifyAuthChange();
  }
}

export function clearSession(): void {
  memorySession = null;
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(SESSION_KEY);
    const sec = getCookieSecurityFlags();
    document.cookie = `hd_access_token=; path=/; max-age=0${sec}`;
    document.cookie = `portal_role=; path=/; max-age=0${sec}`;
    document.cookie = `hd_user_roles=; path=/; max-age=0${sec}`;
    notifyAuthChange();
  }
}

/**
 * Concurrency-safe token rotation with in-flight deduplication.
 * Prevents multiple simultaneous API 401s from racing to rotate the same refresh token,
 * which would trigger the backend's token reuse detector and revoke the entire token family.
 */
export async function refreshSession(): Promise<boolean> {
  if (refreshPromise) {
    return refreshPromise;
  }

  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  const requestId =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `refresh_${Date.now()}`;

  refreshPromise = (async () => {
    try {
      const response = await fetch(
        `${getApiBaseUrl().replace(/\/+$/, "").replace(/\/v1$/, "")}/v1/auth/refresh`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "X-Request-Id": requestId,
          },
          body: JSON.stringify({ refreshToken }),
        }
      );

      if (!response.ok) {
        clearSession();
        return false;
      }

      const data = (await response.json()) as {
        accessToken?: string;
        refreshToken?: string;
      };

      if (!data.accessToken || !data.refreshToken) {
        clearSession();
        return false;
      }

      saveSession({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        user: getStoredUser(),
      });
      return true;
    } catch {
      clearSession();
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}
