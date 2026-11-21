import { describe, it, expect, beforeEach } from "vitest";
import { assertPortalRole, CookieReader } from "./role-guard";

function createMockJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString(
    "base64url"
  );
  const payloadStr = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = "fake_sig_for_zero_trust_test";
  return `${header}.${payloadStr}.${signature}`;
}

function getRedirectUrl(error: unknown): string | null {
  if (!error || typeof error !== "object") return null;
  const e = error as { digest?: string; message?: string; url?: string };
  if (typeof e.url === "string") return e.url;
  if (typeof e.digest === "string" && e.digest.startsWith("NEXT_REDIRECT;")) {
    const parts = e.digest.split(";");
    return parts[2] || parts[1] || null;
  }
  if (typeof e.message === "string" && e.message.startsWith("NEXT_REDIRECT;")) {
    const parts = e.message.split(";");
    return parts[2] || parts[1] || null;
  }
  return null;
}

describe("Zero-Client-Trust Role Guard Verification", () => {
  let mockCookies: Record<string, string> = {};

  const cookieStore: CookieReader = {
    get: (name: string) => (mockCookies[name] ? { value: mockCookies[name] } : undefined),
  };

  beforeEach(() => {
    mockCookies = {};
  });

  it("blocks access when an attacker sets portal_role=org in cookies without a token", async () => {
    mockCookies["portal_role"] = "org"; // Spoofed cookie without token

    try {
      await assertPortalRole("org", cookieStore);
      expect.unreachable("Should have redirected");
    } catch (err) {
      expect(getRedirectUrl(err)).toBe("/login");
    }
  });

  it("blocks access when an attacker sets portal_role=doctor without a token", async () => {
    mockCookies["portal_role"] = "doctor"; // Spoofed cookie without token

    try {
      await assertPortalRole("doctor", cookieStore);
      expect.unreachable("Should have redirected");
    } catch (err) {
      expect(getRedirectUrl(err)).toBe("/login");
    }
  });

  it("blocks a doctor from accessing /org even if portal_role cookie is set to org", async () => {
    const validDoctorToken = createMockJwt({
      sub: "usr-doc-999",
      roles: ["practitioner"],
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    mockCookies["hd_access_token"] = validDoctorToken;
    mockCookies["portal_role"] = "org"; // Attacker attempts role spoofing

    try {
      await assertPortalRole("org", cookieStore);
      expect.unreachable("Should have redirected");
    } catch (err) {
      expect(getRedirectUrl(err)).toBe("/unauthorized?required=org&current=doctor");
    }
  });

  it("permits access to /doctor when carrying a verified practitioner token", async () => {
    const validDoctorToken = createMockJwt({
      sub: "usr-doc-999",
      roles: ["practitioner"],
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    mockCookies["hd_access_token"] = validDoctorToken;
    mockCookies["portal_role"] = "doctor";

    await expect(assertPortalRole("doctor", cookieStore)).resolves.toBeUndefined();
  });

  it("permits access to /org when carrying a verified organization token", async () => {
    const validOrgToken = createMockJwt({
      sub: "usr-org-888",
      roles: ["org_admin"],
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    mockCookies["hd_access_token"] = validOrgToken;
    mockCookies["portal_role"] = "org";

    await expect(assertPortalRole("org", cookieStore)).resolves.toBeUndefined();
  });

  it("blocks an organization admin from accessing /doctor", async () => {
    const validOrgToken = createMockJwt({
      sub: "usr-org-888",
      roles: ["org_admin"],
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    mockCookies["hd_access_token"] = validOrgToken;
    mockCookies["portal_role"] = "doctor"; // Attacker attempts to access doctor workspace

    try {
      await assertPortalRole("doctor", cookieStore);
      expect.unreachable("Should have redirected");
    } catch (err) {
      expect(getRedirectUrl(err)).toBe("/unauthorized?required=doctor&current=org");
    }
  });

  it("rejects an expired token and forces redirect to /login", async () => {
    const expiredToken = createMockJwt({
      sub: "usr-doc-expired",
      roles: ["practitioner"],
      exp: Math.floor(Date.now() / 1000) - 300, // Expired 5 minutes ago
    });

    mockCookies["hd_access_token"] = expiredToken;
    mockCookies["portal_role"] = "doctor";

    try {
      await assertPortalRole("doctor", cookieStore);
      expect.unreachable("Should have redirected");
    } catch (err) {
      expect(getRedirectUrl(err)).toBe("/login");
    }
  });
});
