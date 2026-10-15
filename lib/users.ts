import "server-only";
import { randomBytes, randomInt, scryptSync, timingSafeEqual, createHash } from "crypto";
import { readJson, serialize, writeJson } from "./json-file";

export const STARTING_CASH = 1_000_000;

export interface Holding { symbol: string; qty: number; avgPrice: number }
export interface Order { id: string; symbol: string; side: "buy" | "sell"; qty: number; price: number; at: string }
export interface Alert { id: string; symbol: string; condition: "above" | "below"; price: number; createdAt: string; triggeredAt?: string }
export interface Notification { id: string; title: string; body: string; at: string; read: boolean }

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  verified: boolean;
  disabled: boolean;
  createdAt: string;
  lastLoginAt?: string;
  plan: { id: string; name: string; expiresAt: string } | null;
  cash: number;
  holdings: Holding[];
  orders: Order[];
  watchlist: string[];
  alerts: Alert[];
  notifications: Notification[];
  otp?: { hash: string; expires: number; purpose: "verify" | "reset"; attempts: number };
}

export interface Payment {
  id: string;
  userId: string;
  email: string;
  planId: string;
  planName: string;
  amount: number;
  status: "created" | "paid" | "failed";
  provider: "razorpay" | "demo";
  orderId: string;
  paymentId?: string;
  createdAt: string;
}

interface Db { users: User[]; payments: Payment[] }
const FILE = "app.json";

export async function readDb(): Promise<Db> {
  const db = await readJson<Db>(FILE);
  return { users: db?.users ?? [], payments: db?.payments ?? [] };
}

/** Atomic read-modify-write on the app database. */
export function mutateDb<T>(fn: (db: Db) => T | Promise<T>): Promise<T> {
  return serialize(async () => {
    const db = await readDb();
    const result = await fn(db);
    await writeJson(FILE, db);
    return result;
  });
}

export function hashPassword(pw: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(pw, salt, 64).toString("hex")}`;
}

export function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const a = Buffer.from(hash, "hex");
  const b = scryptSync(pw, salt, 64);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function newOtp(purpose: "verify" | "reset") {
  const code = String(randomInt(100000, 1000000));
  return { code, record: { hash: createHash("sha256").update(code).digest("hex"), expires: Date.now() + 10 * 60_000, purpose, attempts: 0 } };
}

export function checkOtp(user: User, code: string, purpose: "verify" | "reset") {
  const o = user.otp;
  if (!o || o.purpose !== purpose || o.expires < Date.now() || o.attempts >= 5) return false;
  o.attempts++;
  return createHash("sha256").update(code.trim()).digest("hex") === o.hash;
}

export function normalizeEmail(e: string) {
  return e.trim().toLowerCase();
}

export function newUser(name: string, email: string, password: string): User {
  return {
    id: crypto.randomUUID(),
    name: name.trim().slice(0, 80) || email.split("@")[0],
    email: normalizeEmail(email),
    passwordHash: hashPassword(password),
    verified: false,
    disabled: false,
    createdAt: new Date().toISOString(),
    plan: null,
    cash: STARTING_CASH,
    holdings: [],
    orders: [],
    watchlist: ["NIFTY 50", "RELIANCE", "TCS", "HDFCBANK"],
    alerts: [],
    notifications: [
      { id: crypto.randomUUID(), title: "Welcome to Nivesh", body: `You have ₹${STARTING_CASH.toLocaleString("en-IN")} of virtual cash to paper-trade with.`, at: new Date().toISOString(), read: false },
    ],
  };
}

/** Strip secrets before sending a user to the browser. */
export function publicUser(u: User) {
  const { passwordHash, otp, ...rest } = u;
  void passwordHash;
  void otp;
  return { ...rest, planActive: Boolean(u.plan && new Date(u.plan.expiresAt) > new Date()) };
}
export type PublicUser = ReturnType<typeof publicUser>;

export function notify(u: User, title: string, body: string) {
  u.notifications.unshift({ id: crypto.randomUUID(), title, body, at: new Date().toISOString(), read: false });
  u.notifications = u.notifications.slice(0, 50);
}
