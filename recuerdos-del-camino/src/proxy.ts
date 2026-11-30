import { NextResponse, type NextRequest } from "next/server";

// First line of defence: without a session cookie nothing but the login
// screen (and the assets it needs) is reachable. The session itself is
// validated against the database in every page, action and API route.
const SESSION_COOKIE = "rdc_session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ status: "error", reason: "unauthorized" }, { status: 401 });
  }
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/((?!login|api/health|_next/static|_next/image|brand/|icons/|manifest.webmanifest|sw.js|robots.txt|offline.html|favicon.ico|apple-touch-icon.png).*)",
  ],
};
