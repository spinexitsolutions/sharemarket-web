import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { readJson, writeJson } from "./json-file";
import { hashPassword, verifyPassword } from "./users";

export const SESSION_COOKIE = "nivesh_admin";
const MAX_AGE = 60 * 60 * 24 * 7;
const ADMIN_FILE = "admin.json";

function secret() {
  return process.env.AUTH_SECRET || "dev-only-secret-change-me";
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/** A password changed from the admin panel takes precedence over ADMIN_PASSWORD. */
export async function checkPassword(input: string) {
  const stored = await readJson<{ passwordHash?: string }>(ADMIN_FILE);
  if (stored?.passwordHash) return verifyPassword(input, stored.passwordHash);
  return safeEqual(sign(input), sign(process.env.ADMIN_PASSWORD || "admin123"));
}

export async function setAdminPassword(next: string) {
  // Rotating the version invalidates existing admin sessions.
  await writeJson(ADMIN_FILE, { passwordHash: hashPassword(next), version: Date.now() });
}

async function sessionVersion() {
  return String((await readJson<{ version?: number }>(ADMIN_FILE))?.version ?? 0);
}

export async function createSessionToken() {
  const payload = `${Date.now() + MAX_AGE * 1000}.${await sessionVersion()}`;
  return `${payload}.${sign(payload)}`;
}

export async function verifySessionToken(token: string | undefined) {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [exp, ver, sig] = parts;
  if (!safeEqual(sig, sign(`${exp}.${ver}`))) return false;
  return Number(exp) > Date.now() && ver === (await sessionVersion());
}

export async function isAdmin() {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE,
};
