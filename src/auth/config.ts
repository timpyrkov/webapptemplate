/**
 * Optional password gate (see README, "Password protection"). Server-only: read by src/proxy.ts,
 * the /api/auth routes and the root layout. Off unless AUTH_ENABLED=true.
 */
export const SESSION_COOKIE = "app_session";
export const LOGIN_PATH = "/login";
export const SESSION_DAYS = 7;

export function authConfig() {
  const username = process.env.AUTH_USERNAME || "demo";
  const password = process.env.AUTH_PASSWORD || "demo";
  return {
    enabled: process.env.AUTH_ENABLED === "true",
    username,
    password,
    // Signs session cookies. Without AUTH_SECRET it derives from the credentials, so changing the
    // password signs everyone out; set a long random AUTH_SECRET in production.
    secret: process.env.AUTH_SECRET || `${username}:${password}:session`,
  };
}
