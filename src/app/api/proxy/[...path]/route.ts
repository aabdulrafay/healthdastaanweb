import { APPLICATION_COOKIE, setApplicationCookie } from "@/lib/bff-application";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { matchAllowlistedRoute } from "@/lib/bff-allowlist";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  applyNoStoreHeaders,
  clearAuthCookies,
  getBackendBaseUrl,
  isValidSameOrigin,
  refreshTokensWithBackend,
  setAuthCookies,
} from "@/lib/bff-cookies";

async function handleProxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  if (!isValidSameOrigin(request)) {
    return applyNoStoreHeaders(
      NextResponse.json(
        {
          statusCode: 403,
          errorCode: "CSRF_FORBIDDEN",
          message: "Cross-origin request rejected.",
        },
        { status: 403 }
      )
    );
  }

  const { path } = await context.params;
  const match = matchAllowlistedRoute(path || [], request.method);

  if (!match.allowed) {
    return applyNoStoreHeaders(
      NextResponse.json(
        {
          statusCode: 403,
          errorCode: "PROXY_ROUTE_NOT_ALLOWED",
          message: "Requested route or HTTP method is not allowlisted.",
        },
        { status: 403 }
      )
    );
  }

  let accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const applicationToken = match.application
    ? request.cookies.get(APPLICATION_COOKIE)?.value
    : undefined;
  if (applicationToken) accessToken = applicationToken;
  const refreshToken = applicationToken
    ? undefined
    : request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  const requestId = request.headers.get("x-request-id") || crypto.randomUUID();
  let rotated: { accessToken: string; refreshToken: string } | null = null;

  if (match.requiresAuth && !accessToken && refreshToken) {
    rotated = await refreshTokensWithBackend(refreshToken, requestId);
    accessToken = rotated?.accessToken;
  }

  if (match.requiresAuth && !accessToken) {
    return applyNoStoreHeaders(
      NextResponse.json(
        {
          statusCode: 401,
          errorCode: "UNAUTHORIZED",
          message: "Authentication required.",
        },
        { status: 401 }
      )
    );
  }

  const baseUrl = getBackendBaseUrl();
  const targetUrl = new URL(`${baseUrl}${match.normalizedPath}`);
  request.nextUrl.searchParams.forEach((value, key) => {
    targetUrl.searchParams.append(key, value);
  });

  const hasBody = !["GET", "HEAD"].includes(request.method.toUpperCase());
  const rawBody = hasBody ? await request.arrayBuffer() : undefined;

  const buildHeaders = (token?: string): Record<string, string> => {
    const h: Record<string, string> = {
      Accept: request.headers.get("accept") || "application/json",
      "X-Request-Id": requestId,
    };
    if (rawBody?.byteLength) {
      h["Content-Type"] = request.headers.get("content-type") || "application/json";
    }
    if (match.requiresAuth && token) {
      h["Authorization"] = `Bearer ${token}`;
    }
    return h;
  };

  try {
    let backendRes = await fetch(targetUrl.toString(), {
      method: request.method,
      headers: buildHeaders(accessToken),
      body: rawBody?.byteLength ? rawBody : undefined,
      cache: "no-store",
      redirect: "error",
    });

    if (match.requiresAuth && backendRes.status === 401 && refreshToken && !rotated) {
      rotated = await refreshTokensWithBackend(refreshToken, requestId);
      if (rotated) {
        backendRes = await fetch(targetUrl.toString(), {
          method: request.method,
          headers: buildHeaders(rotated.accessToken),
          body: rawBody?.byteLength ? rawBody : undefined,
          cache: "no-store",
          redirect: "error",
        });
      }
    }

    const contentType = backendRes.headers.get("content-type") || "application/json";
    const isJsonPayload =
      contentType.includes("application/json") ||
      match.normalizedPath === "/v1/auth/verify-otp";

    const responseHeaders: Record<string, string> = {
      "Content-Type": contentType,
      ...(backendRes.headers.get("x-request-id")
        ? { "X-Request-Id": backendRes.headers.get("x-request-id")! }
        : {}),
    };
    const contentDisposition = backendRes.headers.get("content-disposition");
    if (contentDisposition) {
      responseHeaders["Content-Disposition"] = contentDisposition;
    }
    const contentTypeOptions = backendRes.headers.get("x-content-type-options");
    if (contentTypeOptions) {
      responseHeaders["X-Content-Type-Options"] = contentTypeOptions;
    }

    let responseBody: BodyInit | null = null;
    let newApplicationToken: string | undefined;

    if (backendRes.status !== 204 && backendRes.status !== 205) {
      if (isJsonPayload) {
        let text = await backendRes.text();
        const data = JSON.parse(text);
        if (!backendRes.ok) {
          text = JSON.stringify({
            errorCode: data.errorCode,
            requestId,
            retryAfterSeconds: data.retryAfterSeconds,
          });
        } else if (match.normalizedPath === "/v1/auth/verify-otp") {
          if (
            typeof data.applicationToken === "string" &&
            data.applicationToken &&
            typeof data.practitionerStatus === "string"
          ) {
            newApplicationToken = data.applicationToken;
          }
          text = JSON.stringify({
            organization: typeof data.organizationId === "string",
            application: Boolean(newApplicationToken),
          });
        }
        responseBody = text;
      } else {
        responseBody = await backendRes.arrayBuffer();
      }
    }

    const response = new NextResponse(responseBody, {
      status: backendRes.status,
      headers: responseHeaders,
    });

    if (newApplicationToken) {
      clearAuthCookies(response);
      setApplicationCookie(response, newApplicationToken);
    } else if (applicationToken && backendRes.status === 401) {
      setApplicationCookie(response, "");
    } else if (rotated) {
      setAuthCookies(response, rotated.accessToken, rotated.refreshToken);
    } else if (match.requiresAuth && backendRes.status === 401) {
      clearAuthCookies(response);
    }

    return applyNoStoreHeaders(response);
  } catch {
    return applyNoStoreHeaders(
      NextResponse.json(
        {
          statusCode: 502,
          errorCode: "BACKEND_UNREACHABLE",
          message: "Upstream service unavailable.",
        },
        { status: 502 }
      )
    );
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
