// app/api/auth/session/route.ts
import { NextResponse } from "next/server";
import { checkAndRefreshSession } from "@/app/lib/auth";

export async function POST() {
  // 1. Call our shared BFF logic
  const user = await checkAndRefreshSession();

  // 2. If NestJS rejected the tokens or they don't exist, return 401
  if (!user) {
    return NextResponse.json(
      { authenticated: false, message: "Session expired" },
      { status: 401 },
    );
  }

  // 3. Otherwise, return the safe user payload (cookies are already updated by checkAndRefreshSession)
  return NextResponse.json({
    authenticated: true,
    user,
  });
}
