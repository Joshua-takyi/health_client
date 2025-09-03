import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(req: NextRequest) {
  // Log all cookies for debugging
  console.log("All cookies:", Object.fromEntries(req.cookies));

  // Try to get token from different possible cookie names
  const token =
    req.cookies.get("token")?.value ||
    req.cookies.get("auth_token")?.value ||
    req.cookies.get("jwt")?.value;

  console.log("Token value:", token);

  // If no token exists, redirect to the sign-in page.
  if (!token) {
    console.log("No token found, redirecting to sign-in");
    return NextResponse.redirect(new URL("/auth/signin", req.url));
  }

  // Check if JWT_SECRET is defined
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    console.log("JWT_SECRET is not defined in environment variables");
    return NextResponse.redirect(new URL("/auth/signin", req.url));
  }

  try {
    // Verify the token and extract the user's role.
    const secret = new TextEncoder().encode(jwtSecret);
    const { payload } = await jwtVerify(token, secret);
    const { role } = payload as { role: string };

    console.log("Decoded token role:", role);

    // The matcher already ensures this middleware runs only for /admin paths.
    // So, we just need to check if the user has the 'admin' role.
    if (role !== "admin") {
      // If the user is not an admin, redirect them to the unauthorized page.
      console.log("User is not admin, redirecting to unauthorized");
      return NextResponse.redirect(new URL("/unauthorized", req.url));
    }

    // If the user is an admin, allow the request to proceed.
    console.log("User is admin, allowing request");
    return NextResponse.next();
  } catch (error) {
    // This catches errors from jwtVerify, like an invalid or expired token.
    console.log("Token verification failed:", error);
    // Redirect to the sign-in page and clear the invalid cookie.
    const response = NextResponse.redirect(new URL("/auth/signin", req.url));
    // Don't delete the cookie here, as it might be helpful for debugging
    return response;
  }
}

// This config ensures the middleware runs on all paths under the /admin route.
export const config = {
  matcher: ["/admin/:path*"],
};
