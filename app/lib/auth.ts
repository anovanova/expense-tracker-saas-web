// lib/auth.ts
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { jwtRefreshDecode } from "./jwtDecode";
import { redirect } from "next/navigation";
import { fetchWithRefreshAuth } from "./api";

export async function checkAndRefreshSession() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;
  const refreshToken = cookieStore.get("refresh_token")?.value;
  const secret = new TextEncoder().encode(process.env.JWT_ACCESS_SECRET);

  // 1. Cryptographically verify Access Token locally at BFF level
  if (accessToken) {
    try {
      const { payload } = await jwtVerify(accessToken, secret);
      return payload.sub;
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
      });

      // If NestJS rejects the refresh token (expired, blacklisted, rotated)
      if (!response.ok) {
        throw new Error("NestJS backend rejected refresh token");
      }

      // NestJS sends back the raw JSON data
      const { access_token, refresh_token } = await response.json();

      // Next.js BFF intercepts the JSON and bakes it into secure Browser Cookies
      cookieStore.set("access_token", access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
      });

      if (refresh_token) {
        cookieStore.set("refresh_token", refresh_token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
          path: "/",
        });
      }

      const { payload } = await jwtVerify(access_token, secret);

      return payload.sub;
    } catch (error) {
      console.error("BFF Refresh Error:", error);

      redirect("/login");
    }
  }

  return null;
}
