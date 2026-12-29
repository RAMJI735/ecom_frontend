import { NextResponse } from "next/server";

export function proxy(request) {
  const { pathname } = request.nextUrl;
  const isAuthRoute = pathname.startsWith("/auth");
  const shouldClearSession =
    request.nextUrl.searchParams.get("expired") === "1" ||
    request.nextUrl.searchParams.get("logout") === "1";

  // Clear any server/HttpOnly token cookie when redirected to /auth after 401 or logout
  if (isAuthRoute && shouldClearSession) {
    const response = NextResponse.next();
    response.cookies.set("token", "", { path: "/", maxAge: 0 });
    response.cookies.set("refreshToken", "", { path: "/", maxAge: 0 });
    return response;
  }

  // Auth verification and redirects are handled after /api/me responds on the client
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico and static assets
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
