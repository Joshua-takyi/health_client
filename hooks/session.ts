"use server";

import { cookies } from "next/headers";

const apiUrl =
  process.env.NODE_ENV === "production"
    ? process.env.NEXT_PUBLIC_PRODUCTION_URL
    : process.env.NEXT_PUBLIC_DEVELOPMENT_URL;

type AuthResponse = {
  user: {
    role: string;
    email: string;
    user_id: string;
  } | null;
};

export async function Auth(): Promise<AuthResponse> {
  if (!apiUrl) {
    console.error("API URL is not defined in environment variables");
    return { user: null };
  }

  // Collect cookies from request
  const cookieStore = await cookies();
  const cookieString = cookieStore.toString();

  try {
    const res = await fetch(`${apiUrl}/profile`, {
      method: "GET",
      headers: {
        ...(cookieString ? { Cookie: cookieString } : {}),
      },
      cache: "no-store", // prevent Next.js from caching user session
    });

    if (!res.ok) {
      return { user: null }; // e.g., 401 Unauthorized
    }

    const data = (await res.json()) as AuthResponse;
    return data;
  } catch (error) {
    console.error("Auth error:", error);
    return { user: null };
  }
}
