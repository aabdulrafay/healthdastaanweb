import { getApiBaseUrl } from "./config";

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

export async function apiClient<T = unknown>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const {
    body,
    params,
    headers: customHeaders = {},
    baseUrl = getApiBaseUrl(),
    ...fetchOptions
  } = options;

  const requestId = generateRequestId();

  // Normalize endpoint URL
  const normalizedBase = baseUrl.replace(/\/+$/, "");
  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = new URL(`${normalizedBase}${normalizedEndpoint}`);

  if (params) {
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined) {
        url.searchParams.append(key, String(val));
      }
    });
  }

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

  const response = await fetch(url.toString(), {
    ...fetchOptions,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const responseRequestId = response.headers.get("x-request-id") || requestId;

  // Read response body safely
  let responseData: unknown = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      responseData = await response.json();
    } catch {
      responseData = null;
    }
  } else {
    try {
      responseData = await response.text();
    } catch {
      responseData = null;
    }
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

apiClient.delete = <T>(endpoint: string, options?: RequestOptions) =>
  apiClient<T>(endpoint, { ...options, method: "DELETE" });
