// proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isExpired } from "./app/lib/jwt";

const PUBLIC_PATHS = ["/login", "/register", "/"];

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some((path) =>
    path === "/" ? pathname === "/" : pathname.startsWith(path),
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Grab both tokens from browser cookies
  const accessToken = request.cookies.get("access_token")?.value;
  const refreshToken = request.cookies.get("refresh_token")?.value;

  if (!refreshToken) {
    if (isPublicPath(pathname)) {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (accessToken && !isExpired(accessToken)) {
    return NextResponse.next();
  }

  try {
    const refreshRes = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/session`,
      {
        method: "POST",
        headers: { cookie: request.headers.get("cookie") ?? "" },
        cache: "no-store",
      },
    );

    if (!refreshRes.ok) {
      // Refresh token itself is invalid/expired → force re-login
      const response = NextResponse.redirect(new URL("/login", request.url));
      response.cookies.delete("access_token");
      response.cookies.delete("refresh_token");
      return response;
    }

    const response = NextResponse.next();
    // Forward every Set-Cookie the BFF issued (new access + rotated refresh)
    const setCookies =
      refreshRes.headers.getSetCookie?.() ??
      ([refreshRes.headers.get("set-cookie")].filter(Boolean) as string[]);

    setCookies.forEach((cookie) =>
      response.headers.append("set-cookie", cookie),
    );

    return response;
  } catch {
    // Network/BFF failure — don't hard-fail the whole request, let downstream 401 naturally
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/accounts/:path",
    "/accounts",
    "/categories/:path",
    "/categories",
    "/transactions",
  ],
};
