/**
 * Runs before every page and API request. With AUTH_ENABLED=true, requests without a valid
 * session go to the login page (pages) or get 401 (API). Delete this file with src/auth to
 * remove password protection entirely.
 */
import { NextResponse, type NextRequest } from "next/server";
import { authConfig, LOGIN_PATH, SESSION_COOKIE } from "@/auth/config";
import { verifySession } from "@/auth/session";

export async function proxy(req: NextRequest) {
  const cfg = authConfig();
  if (!cfg.enabled) return NextResponse.next();
  const { pathname, search } = req.nextUrl;
  if (pathname === LOGIN_PATH || pathname.startsWith("/api/auth/")) return NextResponse.next();
  if (await verifySession(cfg.secret, req.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const url = new URL(LOGIN_PATH, req.url);
  if (pathname !== "/") url.searchParams.set("next", pathname + search);
  return NextResponse.redirect(url);
}

export const config = {
  // everything except build assets and the public files (icons, fonts) the login page itself needs
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons/|assets/).*)"],
};
