import { cookies } from "next/headers";
import { decodeJwt } from "jose";

export const jwtDecode = async () => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")!.value;
  const payload = decodeJwt(accessToken);
  const userId = payload.sub as string;

  return userId;
};

export const jwtRefreshDecode = async () => {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refresh_token")!.value;
  const payload = decodeJwt(refreshToken);
  const userId = payload.sub as string;

  return userId;
};
