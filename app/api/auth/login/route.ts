import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    // 1. Forward credentials to external backend
    const backendRes = await fetch(
      `${process.env.EXTERNAL_BACKEND_URL}/auth/login`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      },
    );

    if (!backendRes.ok) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: backendRes.status },
      );
    }

    // 2. Grab the JWT from the external backend response
    const { access_token, refresh_token } = await backendRes.json();

    // 3. Bake the JWT into an HttpOnly cookie
    const cookieStore = await cookies();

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

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
