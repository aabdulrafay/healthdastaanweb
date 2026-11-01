import { getApiBaseUrl } from "@/lib/config";

export interface StoredUser {
  id: string;
  email?: string;
  phone?: string;
  fullName?: string;
  roles: string[];
  profileId?: string;
  organizationId?: string;
}

interface StoredSession {
  accessToken: string;
  refreshToken: string;
  user?: StoredUser;
}

const SESSION_KEY = "healthdastaan-session";
let memorySession: StoredSession | null = null;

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

export function saveSession(session: StoredSession): void {
  memorySession = session;
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
}

export function clearSession(): void {
  memorySession = null;
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(SESSION_KEY);
  }
}

export async function refreshSession(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;
  const requestId =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `refresh_${Date.now()}`;
  try {
    const response = await fetch(
      `${getApiBaseUrl().replace(/\/+$/, "")}/v1/auth/refresh`,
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
  }
}
