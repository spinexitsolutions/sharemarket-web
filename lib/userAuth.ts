import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { readDb, type User } from "./users";

export const USER_COOKIE = "nivesh_user";
const MAX_AGE = 60 * 60 * 24 * 30;

function sign(v: string) {
  return createHmac("sha256", (process.env.AUTH_SECRET || "dev-only-secret-change-me") + ":user").update(v).digest("base64url");
}

export function userToken(userId: string) {
  const payload = `${userId}.${Date.now() + MAX_AGE * 1000}`;
  return `${payload}.${sign(payload)}`;
}

function parse(token?: string) {
  if (!token) return null;
  const i = token.lastIndexOf(".");
  const payload = token.slice(0, i);
  const sig = token.slice(i + 1);
  const expected = sign(payload);
  if (!sig || sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const [id, exp] = payload.split(".");
  return Number(exp) > Date.now() ? id : null;
}

export async function currentUserId() {
  return parse((await cookies()).get(USER_COOKIE)?.value);
}

export async function currentUser(): Promise<User | null> {
  const id = await currentUserId();
  if (!id) return null;
  const u = (await readDb()).users.find((x) => x.id === id);
  return u && !u.disabled ? u : null;
}

export const userCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE,
};
