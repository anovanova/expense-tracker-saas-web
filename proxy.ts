// proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Grab both tokens from browser cookies
  const accessToken = request.cookies.get("access_token")?.value;
  const refreshToken = request.cookies.get("refresh_token")?.value;

  // 2. Define your security boundary
  const isProtectedRoute = pathname.startsWith("/dashboard");
  if (!isProtectedRoute) return NextResponse.next();

  // --- SCENARIO A: The Ghost (No tokens at all) ---
  if (!accessToken && !refreshToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname); // Remember where they wanted to go
    return NextResponse.redirect(loginUrl);
  }

  // --- SCENARIO B: Has Access Token ---
  if (accessToken) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_ACCESS_SECRET);
      await jwtVerify(accessToken, secret);

      // Access token is valid! Let them pass immediately.
      return NextResponse.next();
    } catch (err) {
      console.log("Proxy Node: Access token is expired or altered.");
    }
  }

  // --- SCENARIO C: Access Token is dead, but Refresh Token is alive ---
  if (refreshToken) {
    try {
      const secret = new TextEncoder().encode(process.env.JWT_REFRESH_SECRET);
      await jwtVerify(refreshToken, secret);

      // Access token is valid! Let them pass immediately.
      return NextResponse.next();
    } catch (err) {
      console.log("Proxy Node: Refresh token is expired or altered.");
      return redirectToLogin(request);
    }
  }

  return redirectToLogin(request);
}

function redirectToLogin(request: NextRequest) {
  const loginUrl = new URL("/login", request.url);
  const response = NextResponse.redirect(loginUrl);
  response.cookies.delete("accessToken");
  response.cookies.delete("refreshToken");
  return response;
}

export const config = {
  // Protect all paths under dashboard
  matcher: ["/dashboard/:path*"],
};
