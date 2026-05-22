import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login", "/register"];

export function middleware(request: NextRequest) {
  // Auth.js v5 beta uses "authjs.session-token" (not "next-auth.session-token" from v4).
  // The cookie may be chunked as "authjs.session-token.0", "authjs.session-token.1", etc.
  const isLoggedIn = request.cookies.getAll().some((c) =>
    c.name.startsWith("authjs.session-token") ||
    c.name.startsWith("__Secure-authjs.session-token"),
  );
  const pathname = request.nextUrl.pathname;

  const isPublicPath = PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );

  // Authenticated users should not see login/register pages
  if (isPublicPath) {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  // All other routes require authentication
  if (!isLoggedIn) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/auth).*)",
  ],
};
