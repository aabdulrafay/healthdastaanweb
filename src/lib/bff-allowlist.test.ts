import { describe, expect, it } from "vitest";
import { matchAllowlistedRoute } from "./bff-allowlist";
import { resolveRolesFromPayload } from "./jwt-auth";

describe("BFF Proxy Route Allowlist", () => {
  const sampleUuid = "11111111-1111-4111-8111-111111111111";

  it("allows documented doctor and org routes with exact methods", () => {
    expect(matchAllowlistedRoute(["v1", "shared", "patients"], "GET")).toEqual({
      allowed: true,
      normalizedPath: "/v1/shared/patients",
      requiresAuth: true,
    });

    expect(
      matchAllowlistedRoute(
        ["v1", "shared", "patients", sampleUuid, "observations"],
        "POST"
      )
    ).toEqual({
      allowed: true,
      normalizedPath: `/v1/shared/patients/${sampleUuid}/observations`,
      requiresAuth: true,
    });

    expect(matchAllowlistedRoute(["v1", "practitioners", "me"], "PATCH")).toEqual({
      allowed: true,
      normalizedPath: "/v1/practitioners/me",
      requiresAuth: true,
    });

    expect(
      matchAllowlistedRoute(["v1", "fhir", "patients", sampleUuid, "$everything"], "GET")
    ).toEqual({
      allowed: true,
      normalizedPath: `/v1/fhir/patients/${sampleUuid}/$everything`,
      requiresAuth: true,
    });

    expect(
      matchAllowlistedRoute(
        ["v1", "shared", "patients", sampleUuid, "documents", sampleUuid, "download"],
        "GET"
      )
    ).toEqual({
      allowed: true,
      normalizedPath: `/v1/shared/patients/${sampleUuid}/documents/${sampleUuid}/download`,
      requiresAuth: true,
    });
  });

  it("rejects non-allowlisted paths, wrong methods, traversal, and SSRF URLs", () => {
    expect(matchAllowlistedRoute(["v1", "admin", "users"], "GET").allowed).toBe(false);
    expect(matchAllowlistedRoute(["v1", "shared", "patients"], "DELETE").allowed).toBe(
      false
    );
    expect(
      matchAllowlistedRoute(["v1", "fhir", "Procedure", sampleUuid], "GET").allowed
    ).toBe(false);
    expect(matchAllowlistedRoute(["v1", "shared", "..", "admin"], "GET").allowed).toBe(
      false
    );
    expect(matchAllowlistedRoute(["https://evil.example", "v1"], "GET").allowed).toBe(
      false
    );
  });
});

describe("Role Resolution Contract Alignment", () => {
  it("grants doctor role when verificationStatus is approved without legacy verified boolean", () => {
    const roles = resolveRolesFromPayload({
      roles: ["practitioner"],
      practitioner: { id: "prac-1", verificationStatus: "approved" },
    });
    expect(roles).toEqual(["doctor"]);
  });

  it("denies org role when organizations array has only pending organizations", () => {
    const roles = resolveRolesFromPayload({
      roles: ["org_staff"],
      organizations: [{ id: "org-1", role: "staff", status: "pending" }],
    });
    expect(roles).toEqual([]);
  });
});
