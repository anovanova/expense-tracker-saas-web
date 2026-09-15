// app/api/auth/session/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { jwtRefreshDecode } from "@/app/lib/jwtDecode";
import { fetchWithRefreshAuth } from "@/app/lib/api";

export async function POST() {
  // 1. Call our shared BFF logic
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;
  const refreshToken = cookieStore.get("refresh_token")?.value;
  const secret = new TextEncoder().encode(process.env.JWT_ACCESS_SECRET);

  // 1. Cryptographically verify Access Token locally at BFF level
  if (accessToken) {
    try {
      const { payload } = await jwtVerify(accessToken, secret);

      return NextResponse.json({
        authenticated: true,
        userId: payload.sub,
      });
    } catch (err) {
      console.log(
        "BFF Node: Access token expired. Proxying refresh to NestJS...",
      );
    }
  }

  // 2. If dead, forward the Refresh Token to NestJS
  if (refreshToken) {
    try {
      const userId = await jwtRefreshDecode();
      const response = await fetchWithRefreshAuth(`/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh_token: refreshToken, userId }),
        cache: "no-store",
      });

      // If NestJS rejects the refresh token (expired, blacklisted, rotated)
      if (!response.ok) {
        return NextResponse.json(
          { authenticated: false, message: "Session expired" },
          { status: 401 },
        );
      }

      // NestJS sends back the raw JSON data
      const { access_token, refresh_token } = await response.json();

      // Next.js BFF intercepts the JSON and bakes it into secure Browser Cookies
      cookieStore.set("access_token", access_token, {
        httpOnly: true, // Prevents client-side JS from reading the token (Mitigates XSS)
        secure: process.env.NODE_ENV === "production", // Requires HTTPS
        sameSite: "strict", // Mitigates CSRF
        path: "/",
        maxAge: 15 * 60, // Match token expiry (e.g., 15 mins)
      });

      cookieStore.set("refresh_token", refresh_token, {
        httpOnly: true, // Prevents client-side JS from reading the token (Mitigates XSS)
        secure: process.env.NODE_ENV === "production", // Requires HTTPS
        sameSite: "strict", // Mitigates CSRF
        path: "/",
        maxAge: 7 * 24 * 60 * 60, // Match token expiry (e.g., 15 mins)
      });

      const { payload } = await jwtVerify(access_token, secret);

      return NextResponse.json({
        authenticated: true,
        userId: payload.sub,
      });
    } catch (error) {
      console.error("BFF Refresh Error:", error);

      cookieStore.delete("access_token");
      cookieStore.delete("refresh_token");

      return NextResponse.json(
        { authenticated: false, message: "Session expired" },
        { status: 401 },
      );
    }
  }

  return NextResponse.json(
    { authenticated: false, message: "Session expired" },
    { status: 401 },
  );
}
