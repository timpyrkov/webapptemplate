/**
 * Session tokens: "<expiry ms>.<HMAC-SHA256 of the expiry>", kept in an HttpOnly cookie. Stateless
 * (nothing stored on the server), so it works on Vercel and Render without a database.
 * Uses Web Crypto, available in Node 18+ and edge runtimes.
 */
const enc = new TextEncoder();

const b64url = (buf: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function hmac(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

/** Compares in time independent of where the strings differ. */
export function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export async function createSession(secret: string, days: number): Promise<{ token: string; maxAge: number }> {
  const maxAge = days * 86400;
  const exp = String(Date.now() + maxAge * 1000);
  return { token: `${exp}.${await hmac(secret, exp)}`, maxAge };
}

export async function verifySession(secret: string, token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !(Number(exp) > Date.now())) return false;
  return safeEqual(sig, await hmac(secret, exp));
}
