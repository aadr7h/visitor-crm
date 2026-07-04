import { NextResponse } from "next/server";

// NOTE: Next.js middleware runs on the Edge runtime, which doesn't support
// the Node "crypto" module that jsonwebtoken needs. So here we only check
// that the cookie *exists* (fast UX-level gate for redirecting to /login).
// The actual signature verification happens server-side in the API routes
// (lib/auth.js -> verifyToken), which run on the Node.js runtime.
export function middleware(req) {
  const token = req.cookies.get("crm_token")?.value;
  const isValid = Boolean(token);

  const { pathname } = req.nextUrl;

  // Protect everything under /dashboard
  if (pathname.startsWith("/dashboard") && !isValid) {
    const loginUrl = new URL("/login", req.url);
    return NextResponse.redirect(loginUrl);
  }

  // If already logged in, skip the login page
  if (pathname === "/login" && isValid) {
    const dashboardUrl = new URL("/dashboard", req.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
