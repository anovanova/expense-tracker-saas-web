// proxy.ts
import { NextResponse, type NextRequest } from "next/server";
import { verifySession, type Role, type Session } from "@/lib/session";

// Matched routes require login. Those listed here also require a role.
const rules: { prefix: string; roles: Role[] }[] = [
  { prefix: "/accounts", roles: ["USER"] },
  { prefix: "/categories", roles: ["USER"] },
  { prefix: "/transactions", roles: ["USER"] },
  { prefix: "/dashboard", roles: ["USER", "SUPERADMIN"] },
];

type Auth =
  | { status: "authenticated"; session: Session; setCookies: string[] }
  | { status: "unauthenticated" }
  | { status: "unavailable" };

function hasAccess(pathname: string, role: Role) {
  const rule = rules.find(
    ({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  return !rule || rule.roles.includes(role);
}

async function refreshTokens(request: NextRequest) {
  try {
    return await fetch(`${process.env.APP_URL}/api/auth/session`, {
      method: "POST",
      headers: { cookie: request.headers.get("cookie") ?? "" },
      cache: "no-store",
    });
  } catch {
    return null;
  }
}

async function authenticate(request: NextRequest): Promise<Auth> {
  const current = await verifySession(
    request.cookies.get("access_token")?.value,
  );

  if (current) {
    return { status: "authenticated", session: current, setCookies: [] };
  }

  if (!request.cookies.has("refresh_token")) {
    return { status: "unauthenticated" };
  }

  const res = await refreshTokens(request);
  if (res?.status === 401 || res?.status === 403) {
    return { status: "unauthenticated" };
  }
  if (!res?.ok) return { status: "unavailable" };

  // Make the new cookies visible to this request's render
  new NextResponse(null, { headers: res.headers }).cookies
    .getAll()
    .forEach(({ name, value }) => request.cookies.set(name, value));

  const renewed = await verifySession(
    request.cookies.get("access_token")?.value,
  );
  if (!renewed) return { status: "unauthenticated" };

  return {
    status: "authenticated",
    session: renewed,
    setCookies: res.headers.getSetCookie(),
  };
}

function redirectToLogin(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/login", request.url));
  response.cookies.delete("access_token");
  response.cookies.delete("refresh_token");
  return response;
}

export async function proxy(request: NextRequest) {
  const auth = await authenticate(request);

  if (auth.status === "unauthenticated") return redirectToLogin(request);
  if (auth.status === "unavailable") {
    return new NextResponse("Service unavailable", { status: 503 });
  }

  const init = { request: { headers: request.headers } };
  const response = hasAccess(request.nextUrl.pathname, auth.session.role)
    ? NextResponse.next(init)
    : NextResponse.rewrite(new URL("/forbidden", request.url), {
        ...init,
        status: 403,
      });

  auth.setCookies.forEach((cookie) =>
    response.headers.append("set-cookie", cookie),
  );
  return response;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/profile/:path*",
    "/accounts/:path*",
    "/categories/:path*",
    "/transactions/:path*",
  ],
};
