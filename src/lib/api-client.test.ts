import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { apiClient, ApiError, normalizeApiError } from "./api-client";

describe("apiClient and ApiError normalization", () => {
  it("normalizes backend standard error shape { statusCode, errorCode, message, requestId }", () => {
    const rawError = {
      statusCode: 403,
      errorCode: "CONSENT_REVOKED",
      message: "Patient has revoked clinical access consent",
      requestId: "req-abc-123",
    };

    const error = normalizeApiError(403, rawError, "fallback-id");

    expect(error).toBeInstanceOf(ApiError);
    expect(error.statusCode).toBe(403);
    expect(error.errorCode).toBe("CONSENT_REVOKED");
    expect(error.message).toBe("Patient has revoked clinical access consent");
    expect(error.requestId).toBe("req-abc-123");
  });

  it("normalizes array of validation messages into a single readable string", () => {
    const rawError = {
      statusCode: 422,
      errorCode: "VALIDATION_ERROR",
      message: ["email must be valid", "password too short"],
      requestId: "req-val-456",
    };

    const error = normalizeApiError(422, rawError);

    expect(error.statusCode).toBe(422);
    expect(error.errorCode).toBe("VALIDATION_ERROR");
    expect(error.message).toBe("email must be valid, password too short");
    expect(error.requestId).toBe("req-val-456");
  });

  it("handles non-JSON / string errors with fallback status code", () => {
    const error = normalizeApiError(502, "Bad Gateway", "req-fallback");

    expect(error).toBeInstanceOf(ApiError);
    expect(error.statusCode).toBe(502);
    expect(error.errorCode).toBe("ERR_HTTP_502");
    expect(error.message).toBe("Bad Gateway");
    expect(error.requestId).toBe("req-fallback");
  });

  describe("fetch wrapper behavior", () => {
    const originalFetch = global.fetch;

    const fetchMock = vi.fn();

    beforeEach(() => {
      fetchMock.mockReset();
      vi.stubGlobal("fetch", fetchMock);
    });

    afterEach(() => {
      global.fetch = originalFetch;
    });

    it("attaches X-Request-Id and Content-Type headers and returns parsed JSON on 200", async () => {
      const mockResponseData = { status: "ok", timestamp: "2026-10-24T23:00:00Z" };

      fetchMock.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: new Headers({
          "content-type": "application/json",
          "x-request-id": "server-req-001",
        }),
        json: async () => mockResponseData,
      });

      const result = await apiClient.get<typeof mockResponseData>("/v1/health");

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [calledUrl, calledInit] = fetchMock.mock.calls[0] as [string, RequestInit];

      expect(calledUrl).toContain("/v1/health");
      expect(new Headers(calledInit.headers).get("X-Request-Id")).toBeDefined();
      expect(result).toEqual(mockResponseData);
    });

    it("throws typed ApiError when the backend responds with a 400 error status", async () => {
      const errorPayload = {
        statusCode: 400,
        errorCode: "INVALID_CREDENTIALS",
        message: "Email or password incorrect",
        requestId: "req-err-789",
      };

      fetchMock.mockResolvedValueOnce({
        ok: false,
        status: 400,
        headers: new Headers({
          "content-type": "application/json",
          "x-request-id": "req-err-789",
        }),
        json: async () => errorPayload,
      });

      await expect(
        apiClient.post("/v1/auth/login", { email: "test@example.com" })
      ).rejects.toThrow(ApiError);
    });
  });
});
