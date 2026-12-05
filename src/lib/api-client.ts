import { getApiBaseUrl } from "./config";
import { clearSession, refreshSession } from "@/features/auth/session-store";

export interface ApiErrorShape {
  statusCode: number;
  errorCode: string;
  message: string;
  requestId?: string;
  raw?: unknown;
}

export class ApiError extends Error {
  readonly statusCode: number;
  readonly errorCode: string;
  readonly requestId?: string;
  readonly raw?: unknown;

  constructor(shape: ApiErrorShape) {
    super(shape.message);
    this.name = "ApiError";
    this.statusCode = shape.statusCode;
    this.errorCode = shape.errorCode;
    this.requestId = shape.requestId;
    this.raw = shape.raw;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export class ApiTransportError extends ApiError {
  readonly cause: unknown;

  constructor(
    errorCode: "NETWORK_ERROR" | "REQUEST_ABORTED" | "REQUEST_TIMEOUT",
    message: string,
    requestId: string,
    cause: unknown
  ) {
    super({
      statusCode: 0,
      errorCode,
      message,
      requestId,
      raw: cause,
    });
    this.name = "ApiTransportError";
    this.cause = cause;
    Object.setPrototypeOf(this, ApiTransportError.prototype);
  }
}

export function getUserFacingErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (!(error instanceof ApiError)) {
    return error instanceof Error && error.message.length < 120
      ? error.message
      : fallback;
  }

  if (error.errorCode === "REQUEST_ABORTED") {
    return "The request was cancelled.";
  }
  if (error.errorCode === "NETWORK_ERROR" || error.statusCode === 0) {
    return "We could not connect right now. Please try again.";
  }

  switch (error.statusCode) {
    case 400:
      return "Please check your information and try again.";
    case 401:
      return "Your sign-in details could not be verified.";
    case 403:
      if (
        error.message &&
        (error.message.includes("pending verification") ||
          error.message.includes("locked") ||
          error.message.includes("suspended") ||
          error.message.includes("blocked"))
      ) {
        return error.message;
      }
      return "You do not have permission to do that.";
    case 404:
      return "We could not find what you requested.";
    case 409:
      return "This information is already in use.";
    case 422:
      return "Please check the highlighted information.";
    case 429:
      return "Too many attempts. Please wait a moment and try again.";
    default:
      return error.statusCode >= 500
        ? "Our service is having trouble. Please try again shortly."
        : fallback;
  }
}

/**
 * Normalizes backend error payloads into a typed ApiError instance.
 * Backend standard error shape: { statusCode, errorCode, message, requestId }
 */
export function normalizeApiError(
  responseStatus: number,
  data: unknown,
  fallbackRequestId?: string
): ApiError {
  if (typeof data === "object" && data !== null) {
    const errorObj = data as Record<string, unknown>;
    const statusCode =
      typeof errorObj.statusCode === "number" ? errorObj.statusCode : responseStatus;
    const errorCode =
      typeof errorObj.errorCode === "string"
        ? errorObj.errorCode
        : `ERR_HTTP_${statusCode}`;

    let message = "An unexpected error occurred";
    if (typeof errorObj.message === "string") {
      message = errorObj.message;
    } else if (Array.isArray(errorObj.message)) {
      message = errorObj.message.join(", ");
    } else if (typeof errorObj.error === "string") {
      message = errorObj.error;
    }

    const requestId =
      typeof errorObj.requestId === "string" ? errorObj.requestId : fallbackRequestId;

    return new ApiError({
      statusCode,
      errorCode,
      message,
      requestId,
      raw: data,
    });
  }

  return new ApiError({
    statusCode: responseStatus,
    errorCode: `ERR_HTTP_${responseStatus}`,
    message:
      typeof data === "string" && data.length > 0
        ? data
        : `Request failed with status ${responseStatus}`,
    requestId: fallbackRequestId,
    raw: data,
  });
}

function generateRequestId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
  baseUrl?: string;
}

function isAuthEndpoint(endpoint: string): boolean {
  return (
    endpoint.includes("/auth/login") ||
    endpoint.includes("/auth/refresh") ||
    endpoint.includes("/auth/logout")
  );
}

/**
 * Unwraps standard backend envelope `{ success: true, data: T, meta?, requestId }`.
 * Falls back to returning the payload directly for non-enveloped endpoints (/v1/auth/*, /v1/fhir/*).
 */
export function unwrapEnvelope<T>(payload: unknown): T {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "success" in payload &&
    "data" in payload
  ) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export interface PaginatedResult<T> {
  items: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export function unwrapPaginatedEnvelope<T>(payload: unknown): PaginatedResult<T> {
  if (typeof payload === "object" && payload !== null) {
    const obj = payload as Record<string, unknown>;
    if ("success" in obj && "data" in obj && Array.isArray(obj.data)) {
      const metaObj = (obj.meta as Record<string, unknown>) || {};
      return {
        items: obj.data as T[],
        meta: {
          page: Number(metaObj.page ?? 1),
          limit: Number(metaObj.limit ?? 20),
          total: Number(metaObj.total ?? obj.data.length),
          totalPages: Number(metaObj.totalPages ?? 1),
        },
      };
    }
    if (Array.isArray(obj.items)) {
      const metaObj = (obj.meta as Record<string, unknown>) || {};
      return {
        items: obj.items as T[],
        meta: {
          page: Number(metaObj.page ?? 1),
          limit: Number(metaObj.limit ?? 20),
          total: Number(metaObj.total ?? obj.items.length),
          totalPages: Number(metaObj.totalPages ?? 1),
        },
      };
    }
    if (Array.isArray(payload)) {
      return {
        items: payload as T[],
        meta: { page: 1, limit: payload.length, total: payload.length, totalPages: 1 },
      };
    }
  }
  return { items: [], meta: { page: 1, limit: 20, total: 0, totalPages: 1 } };
}

function buildTargetUrl(
  endpoint: string,
  baseUrl?: string,
  params?: Record<string, string | number | boolean | undefined>
): string {
  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;

  let target: URL;
  if (typeof window !== "undefined" && !baseUrl) {
    // Browser calls go strictly through Next.js BFF (/api/* or /api/proxy/v1/*)
    const bffPath = normalizedEndpoint.startsWith("/api/")
      ? normalizedEndpoint
      : normalizedEndpoint.startsWith("/v1/")
        ? `/api/proxy${normalizedEndpoint}`
        : `/api/proxy/v1${normalizedEndpoint}`;
    target = new URL(bffPath, window.location.origin);
  } else {
    const resolvedBase = (baseUrl || getApiBaseUrl())
      .replace(/\/+$/, "")
      .replace(/\/v1$/, "");
    target = new URL(`${resolvedBase}${normalizedEndpoint}`);
  }

  if (params) {
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined) {
        target.searchParams.append(key, String(val));
      }
    });
  }

  return typeof window !== "undefined" && !baseUrl
    ? `${target.pathname}${target.search}`
    : target.toString();
}

export async function apiClient<T = unknown>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, params, headers: customHeaders = {}, baseUrl, ...fetchOptions } = options;

  const requestId = generateRequestId();
  const targetUrl = buildTargetUrl(endpoint, baseUrl, params);

  const headers = new Headers(customHeaders as HeadersInit);
  if (!headers.has("Content-Type") && body !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }
  if (!headers.has("X-Request-Id")) {
    headers.set("X-Request-Id", requestId);
  }

  let response: Response;
  try {
    response = await fetch(targetUrl, {
      ...fetchOptions,
      credentials: fetchOptions.credentials ?? "include",
      cache: "no-store",
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiTransportError(
        "REQUEST_ABORTED",
        "The request was cancelled before it completed.",
        requestId,
        error
      );
    }

    throw new ApiTransportError(
      "NETWORK_ERROR",
      "The backend could not be reached. Please try again.",
      requestId,
      error
    );
  }

  const responseRequestId = response.headers.get("x-request-id") || requestId;

  // Read response body safely
  let responseData: unknown = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      responseData = await response.json();
    } catch (error) {
      if (response.ok) {
        throw new ApiError({
          statusCode: response.status,
          errorCode: "RESPONSE_PARSE_ERROR",
          message: "The backend returned an invalid JSON response.",
          requestId: responseRequestId,
          raw: error,
        });
      }
      responseData = null;
    }
  } else {
    try {
      responseData = await response.text();
    } catch (error) {
      if (response.ok) {
        throw new ApiError({
          statusCode: response.status,
          errorCode: "RESPONSE_READ_ERROR",
          message: "The backend response could not be read.",
          requestId: responseRequestId,
          raw: error,
        });
      }
      responseData = null;
    }
  }

  if (!response.ok && response.status === 401 && !isAuthEndpoint(endpoint)) {
    const refreshed = await refreshSession();
    if (refreshed) {
      return apiClient<T>(endpoint, options);
    }
    clearSession();
  }

  if (!response.ok) {
    throw normalizeApiError(response.status, responseData, responseRequestId);
  }

  return responseData as T;
}

apiClient.get = <T>(endpoint: string, options?: RequestOptions) =>
  apiClient<T>(endpoint, { ...options, method: "GET" });

apiClient.post = <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
  apiClient<T>(endpoint, { ...options, method: "POST", body });

apiClient.put = <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
  apiClient<T>(endpoint, { ...options, method: "PUT", body });

apiClient.patch = <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
  apiClient<T>(endpoint, { ...options, method: "PATCH", body });

apiClient.delete = <T>(endpoint: string, options?: RequestOptions) =>
  apiClient<T>(endpoint, { ...options, method: "DELETE" });
