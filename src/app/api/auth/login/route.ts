import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  applyNoStoreHeaders,
  clearAuthCookies,
  getBackendBaseUrl,
  isValidSameOrigin,
  setAuthCookies,
} from "@/lib/bff-cookies";

export async function POST(request: NextRequest) {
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return applyNoStoreHeaders(
      NextResponse.json(
        { statusCode: 400, errorCode: "BAD_REQUEST", message: "Invalid JSON payload." },
        { status: 400 }
      )
    );
  }

  const requestId = request.headers.get("x-request-id") || crypto.randomUUID();
  const baseUrl = getBackendBaseUrl();

  try {
    const backendRes = await fetch(`${baseUrl}/v1/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Request-Id": requestId,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data = (await backendRes.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (!backendRes.ok || !data) {
      const errRes = NextResponse.json(
        data ?? {
          statusCode: backendRes.status,
          errorCode: "AUTH_FAILED",
          message: "Authentication failed.",
          requestId,
        },
        { status: backendRes.status }
      );
      clearAuthCookies(errRes);
      return applyNoStoreHeaders(errRes);
    }

    const accessToken = typeof data.accessToken === "string" ? data.accessToken : "";
    const refreshToken = typeof data.refreshToken === "string" ? data.refreshToken : "";

    if (!accessToken) {
      return applyNoStoreHeaders(
        NextResponse.json(
          {
            statusCode: 502,
            errorCode: "INVALID_AUTH_RESPONSE",
            message: "Missing token from backend.",
          },
          { status: 502 }
        )
      );
    }

    // Never expose raw accessToken or refreshToken to browser JavaScript
    const response = NextResponse.json({ user: data.user ?? null }, { status: 200 });
    setAuthCookies(response, accessToken, refreshToken || undefined);
    return applyNoStoreHeaders(response);
  } catch {
    return applyNoStoreHeaders(
      NextResponse.json(
        {
          statusCode: 502,
          errorCode: "BACKEND_UNREACHABLE",
          message: "Unable to reach auth service.",
        },
        { status: 502 }
      )
    );
  }
}
