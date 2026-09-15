import { decodeJwt } from "jose";

interface AccessTokenPayload {
  userId: string;
  exp: number;
  iat?: number;
  [key: string]: unknown;
}

export function isExpired(token: string, skewSeconds = 10): boolean {
  try {
    const { exp } = decodeJwt<AccessTokenPayload>(token);
    if (!exp) return true;
    return Date.now() >= (exp - skewSeconds) * 1000;
  } catch {
    return true;
  }
}
