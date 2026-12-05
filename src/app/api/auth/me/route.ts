import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  applyNoStoreHeaders,
  clearAuthCookies,
  getBackendBaseUrl,
  refreshTokensWithBackend,
  setAuthCookies,
} from "@/lib/bff-cookies";

export async function GET(request: NextRequest) {
  let accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  const requestId = request.headers.get("x-request-id") || crypto.randomUUID();
  const baseUrl = getBackendBaseUrl();

  let rotated: { accessToken: string; refreshToken: string } | null = null;

  if (!accessToken && refreshToken) {
    rotated = await refreshTokensWithBackend(refreshToken, requestId);
    accessToken = rotated?.accessToken;
  }

  if (!accessToken) {
    return applyNoStoreHeaders(
      NextResponse.json(
        { statusCode: 401, errorCode: "UNAUTHORIZED", message: "Not authenticated." },
        { status: 401 }
      )
    );
  }

  try {
    let backendRes = await fetch(`${baseUrl}/v1/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
        "X-Request-Id": requestId,
      },
      cache: "no-store",
    });

    if (backendRes.status === 401 && refreshToken && !rotated) {
      rotated = await refreshTokensWithBackend(refreshToken, requestId);
      if (rotated) {
        backendRes = await fetch(`${baseUrl}/v1/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${rotated.accessToken}`,
            Accept: "application/json",
            "X-Request-Id": requestId,
          },
          cache: "no-store",
        });
      }
    }

    const data = await backendRes.json().catch(() => null);
    if (!backendRes.ok || !data) {
      const errRes = NextResponse.json(
        data ?? {
          statusCode: backendRes.status,
          errorCode: "UNAUTHORIZED",
          message: "Session invalid.",
        },
        { status: backendRes.status }
      );
      if (backendRes.status === 401) {
        clearAuthCookies(errRes);
      }
      return applyNoStoreHeaders(errRes);
    }

    const response = NextResponse.json(data, { status: 200 });
    if (rotated) {
      setAuthCookies(response, rotated.accessToken, rotated.refreshToken);
    }
    return applyNoStoreHeaders(response);
  } catch {
    return applyNoStoreHeaders(
      NextResponse.json(
        {
          statusCode: 502,
          errorCode: "BACKEND_UNREACHABLE",
          message: "Unable to verify session.",
        },
        { status: 502 }
      )
    );
  }
}
