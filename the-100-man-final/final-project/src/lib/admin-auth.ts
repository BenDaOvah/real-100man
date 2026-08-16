// Shared-password admin auth for The $100 Man.
//
// Uses Web Crypto (crypto.subtle) rather than Node's `crypto` module on
// purpose: Next.js middleware runs on Vercel's Edge Runtime, which does
// not have Node's `crypto` module available, but does have the standard
// Web Crypto API globally. Using the same helper here and in the API
// route keeps both in sync without duplicating logic.

export const ADMIN_COOKIE_NAME = "admin_session";

async function hmacHex(message: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/** Compares a candidate password against ADMIN_PASSWORD without leaking
 * timing information about how many characters matched. */
export function checkPassword(candidate: string): boolean {
  const real = process.env.ADMIN_PASSWORD ?? "";
  if (!real) return false;
  return timingSafeEqual(candidate, real);
}

/** The token that a valid session cookie must contain. Never stores the
 * raw password in the cookie — just an HMAC signature of it, keyed by a
 * separate secret. Changing ADMIN_PASSWORD invalidates all sessions. */
export async function getExpectedToken(): Promise<string> {
  const password = process.env.ADMIN_PASSWORD ?? "";
  const secret = process.env.ADMIN_SESSION_SECRET ?? "dev-secret-change-me";
  return hmacHex(password, secret);
}

export async function isValidToken(token: string | undefined | null): Promise<boolean> {
  if (!token) return false;
  const expected = await getExpectedToken();
  return timingSafeEqual(token, expected);
}
