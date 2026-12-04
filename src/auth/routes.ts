/** Handlers behind /api/auth/login, /logout (POST) and /status (GET), re-exported from src/app/api/auth. */
import { connection, NextResponse, type NextRequest } from "next/server";
import { authConfig, SESSION_COOKIE, SESSION_DAYS } from "./config";
import { createSession, safeEqual, verifySession } from "./session";

const cookieBase = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/" };

export async function login(req: NextRequest) {
  const cfg = authConfig();
  if (!cfg.enabled) return NextResponse.json({ ok: true });
  const body = (await req.json().catch(() => null)) as { username?: unknown; password?: unknown } | null;
  const username = typeof body?.username === "string" ? body.username : "";
  const password = typeof body?.password === "string" ? body.password : "";
  // both are always compared, so the response time does not reveal which one was wrong
  const [userOk, passOk] = [safeEqual(username, cfg.username), safeEqual(password, cfg.password)];
  if (!userOk || !passOk) {
    await new Promise((r) => setTimeout(r, 600));  // slows down password guessing
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const { token, maxAge } = await createSession(cfg.secret, SESSION_DAYS);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, token, { ...cookieBase, maxAge });
  return res;
}

/** { enabled, signedIn }: lets the header show Log out only when there is something to log out of. */
export async function status(req: NextRequest) {
  await connection();
  const cfg = authConfig();
  const signedIn = cfg.enabled && await verifySession(cfg.secret, req.cookies.get(SESSION_COOKIE)?.value);
  return NextResponse.json({ enabled: cfg.enabled, signedIn });
}

export function logout() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { ...cookieBase, maxAge: 0 });
  return res;
}
