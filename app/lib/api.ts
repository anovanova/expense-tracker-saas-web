import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function fetchWithAuth(
  endpoint: string,
  options: RequestInit = {},
) {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  // If no token exists, handle unauthorized state (e.g., redirect to login)
  if (!token) {
    redirect("/login");
  }

  const headers = {
    ...options.headers,
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`, // Inject the JWT for the external backend
  };

  const response = await fetch(
    `${process.env.EXTERNAL_BACKEND_URL}${endpoint}`,
    {
      ...options,
      headers,
    },
  );

  // Handle Token Expiration globally (e.g., 401 Unauthorized)
  if (response.status === 401) {
    // Logic to trigger token refresh or redirect
    redirect("/login");
  }

  return response;
}

export async function fetchWithRefreshAuth(
  endpoint: string,
  options: RequestInit = {},
) {
  const cookieStore = await cookies();
  const token = cookieStore.get("refresh_token")?.value;

  // If no token exists, handle unauthorized state (e.g., redirect to login)
  if (!token) {
    redirect("/login");
  }

  const headers = {
    ...options.headers,
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`, // Inject the JWT for the external backend
  };

  const response = await fetch(
    `${process.env.EXTERNAL_BACKEND_URL}${endpoint}`,
    {
      ...options,
      headers,
    },
  );

  // Handle Token Expiration globally (e.g., 401 Unauthorized)
  if (response.status === 401) {
    // Logic to trigger token refresh or redirect
    redirect("/login");
  }

  return response;
}
