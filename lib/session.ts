import { jwtVerify } from "jose";

export type Role = "USER" | "SUPERADMIN";
export type Session = { sub: string; role: Role };

const secret = new TextEncoder().encode(process.env.JWT_ACCESS_SECRET!);

export async function verifySession(token?: string): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);

    return payload as unknown as Session;
  } catch (error) {
    return null;
  }
}
