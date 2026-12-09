import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/auth";

export function proxy(request: NextRequest) {
  // Get the pathname from the request
  const { pathname } = request.nextUrl;

  // Server action calls are checked by requireSession() in actions.ts; a redirect from here breaks them on the client
  if (request.method === "POST" && request.headers.has("next-action")) {
    return NextResponse.next();
  }

  // Skip authentication check for login page and public API routes
  if (
    pathname === "/login" ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/agent")
  ) {
    return NextResponse.next();
  }

  // Check for authentication cookie
  const authCookie = request.cookies.get("auth-session");

  // If no auth cookie or invalid value, redirect to login
  if (!verifySessionToken(authCookie?.value)) {
    const loginUrl = new URL("/login", request.url);
    // Add the attempted URL as a query param to redirect back after login
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // User is authenticated, allow the request
  return NextResponse.next();
}

// Configure which routes the middleware should run on
export const config = {
  // Protect all routes except:
  // - /api/auth/* (auth endpoints)
  // - /login (login page)
  // - /_next/* (Next.js internals)
  // - /favicon.ico and other static files
  matcher: ["/((?!api/auth|login|_next/static|_next/image|favicon.ico).*)"],
};
