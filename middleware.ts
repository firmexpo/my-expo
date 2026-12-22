import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE } from "./app/lib/auth-config";

export function middleware(request: NextRequest) {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set(
      "next",
      `${request.nextUrl.pathname}${request.nextUrl.search}`
    );
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/b-administrator", "/b-administrator/:path*"],
};
