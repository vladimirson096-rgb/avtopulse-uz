import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "avtopulse_admin_session";

function getSecret(): string {
  return process.env.ADMIN_PASSWORD || "avtopulse-admin-2026";
}

export function createAdminToken(): string {
  const payload = "admin-authenticated";
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token?: string | null): boolean {
  if (!token) return false;
  const expected = createAdminToken();
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;
