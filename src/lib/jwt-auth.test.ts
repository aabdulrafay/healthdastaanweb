import { describe, it, expect } from "vitest";
import {
  parseJwtPayload,
  verifyAccessToken,
  isAuthorizedForPortalRole,
} from "./jwt-auth";

function createMockJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString(
    "base64url"
  );
  const payloadStr = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = "fake_signature_bytes_for_testing";
  return `${header}.${payloadStr}.${signature}`;
}

describe("jwt-auth Zero-Client-Trust verification", () => {
  it("returns null for malformed tokens", () => {
    expect(parseJwtPayload(null)).toBeNull();
    expect(parseJwtPayload("")).toBeNull();
    expect(parseJwtPayload("invalid-token")).toBeNull();
    expect(parseJwtPayload("a.b")).toBeNull();
    expect(verifyAccessToken("not.a.token").isValid).toBe(false);
  });

  it("verifies a valid practitioner token for doctor role", () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const token = createMockJwt({
      sub: "usr-doc-123",
      email: "doc@healthdastaan.com",
      roles: ["practitioner"],
      exp: futureExp,
    });

    const result = verifyAccessToken(token);
    expect(result.isValid).toBe(true);
    expect(result.isExpired).toBe(false);
    expect(result.userId).toBe("usr-doc-123");
    expect(result.verifiedRoles).toEqual(["doctor"]);

    expect(isAuthorizedForPortalRole(token, "doctor")).toBe(true);
    expect(isAuthorizedForPortalRole(token, "org")).toBe(false);
  });

  it("verifies an organization admin token for org role", () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const token = createMockJwt({
      sub: "usr-org-456",
      email: "admin@hospital.com",
      roles: ["org_admin"],
      exp: futureExp,
    });

    const result = verifyAccessToken(token);
    expect(result.isValid).toBe(true);
    expect(result.verifiedRoles).toEqual(["org"]);

    expect(isAuthorizedForPortalRole(token, "doctor")).toBe(false);
    expect(isAuthorizedForPortalRole(token, "org")).toBe(true);
  });

  it("verifies dual-role tokens for both doctor and org", () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const token = createMockJwt({
      sub: "usr-dual-789",
      roles: ["doctor", "org_staff"],
      exp: futureExp,
    });

    const result = verifyAccessToken(token);
    expect(result.isValid).toBe(true);
    expect(result.verifiedRoles).toContain("doctor");
    expect(result.verifiedRoles).toContain("org");

    expect(isAuthorizedForPortalRole(token, "doctor")).toBe(true);
    expect(isAuthorizedForPortalRole(token, "org")).toBe(true);
  });

  it("detects expired tokens and denies authorization", () => {
    const pastExp = Math.floor(Date.now() / 1000) - 60; // 1 minute ago
    const expiredToken = createMockJwt({
      sub: "usr-doc-expired",
      roles: ["practitioner"],
      exp: pastExp,
    });

    const result = verifyAccessToken(expiredToken);
    expect(result.isValid).toBe(false);
    expect(result.isExpired).toBe(true);
    expect(result.verifiedRoles).toEqual([]);

    expect(isAuthorizedForPortalRole(expiredToken, "doctor")).toBe(false);
  });

  it("denies access to patient-only or admin-only tokens", () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const patientToken = createMockJwt({
      sub: "usr-patient-111",
      roles: ["patient"],
      exp: futureExp,
    });

    expect(isAuthorizedForPortalRole(patientToken, "doctor")).toBe(false);
    expect(isAuthorizedForPortalRole(patientToken, "org")).toBe(false);
  });

  it("verifies tokens when roles are provided via authenticated session claims", () => {
    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    const tokenWithoutRoles = createMockJwt({
      sub: "usr-doc-noroles",
      email: "doc@healthdastaan.com",
      exp: futureExp,
    });

    const result = verifyAccessToken(tokenWithoutRoles, ["practitioner"]);
    expect(result.isValid).toBe(true);
    expect(result.verifiedRoles).toEqual(["doctor"]);
    expect(isAuthorizedForPortalRole(tokenWithoutRoles, "doctor", ["practitioner"])).toBe(
      true
    );
  });
});
