import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  ACCESS_TOKEN_COOKIE,
  applyNoStoreHeaders,
  getBackendBaseUrl,
  isValidSameOrigin,
  setAuthCookies,
} from "@/lib/bff-cookies";

const schema = z.object({
  portalRole: z.enum(["doctor", "org"]),
});

export async function POST(request: NextRequest) {
  if (!isValidSameOrigin(request)) {
    return applyNoStoreHeaders(
      NextResponse.json({ errorCode: "CSRF_ORIGIN_MISMATCH" }, { status: 403 })
    );
  }

  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  if (!accessToken) {
    return applyNoStoreHeaders(
      NextResponse.json({ errorCode: "UNAUTHORIZED" }, { status: 401 })
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return applyNoStoreHeaders(
      NextResponse.json({ errorCode: "BAD_REQUEST" }, { status: 400 })
    );
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return applyNoStoreHeaders(
      NextResponse.json({ errorCode: "BAD_REQUEST" }, { status: 400 })
    );
  }

  const targetRole = parsed.data.portalRole === "doctor" ? "practitioner" : "org_staff";
  const requestId = request.headers.get("x-request-id") || crypto.randomUUID();
  const baseUrl = getBackendBaseUrl();

  try {
    const backendRes = await fetch(`${baseUrl}/v1/auth/switch-role`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
        "X-Request-Id": requestId,
      },
      body: JSON.stringify({ role: targetRole }),
      cache: "no-store",
      redirect: "error",
    });

    const payload = (await backendRes.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (!backendRes.ok || !payload) {
      return applyNoStoreHeaders(
        NextResponse.json(
          {
            errorCode:
              typeof payload?.errorCode === "string" ? payload.errorCode : "FORBIDDEN",
          },
          { status: backendRes.status || 403 }
        )
      );
    }

    const inner =
      payload.data && typeof payload.data === "object"
        ? (payload.data as Record<string, unknown>)
        : payload;
    const nextToken = typeof inner.accessToken === "string" ? inner.accessToken : "";
    if (!nextToken) {
      return applyNoStoreHeaders(
        NextResponse.json({ errorCode: "AUTH_FAILED" }, { status: 500 })
      );
    }

    const res = NextResponse.json(
      { ok: true, portalRole: parsed.data.portalRole },
      { status: 200 }
    );
    setAuthCookies(res, nextToken);
    res.cookies.set("portal_role", parsed.data.portalRole, {
      path: "/",
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
    });
    return applyNoStoreHeaders(res);
  } catch {
    return applyNoStoreHeaders(
      NextResponse.json({ errorCode: "BACKEND_UNREACHABLE" }, { status: 502 })
    );
  }
}
