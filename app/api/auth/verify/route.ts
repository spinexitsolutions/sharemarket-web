import { NextResponse } from "next/server";
import { body, fail } from "@/lib/api";
import { emailLayout, sendEmail } from "@/lib/email";
import { USER_COOKIE, userCookieOptions, userToken } from "@/lib/userAuth";
import { checkOtp, mutateDb, normalizeEmail } from "@/lib/users";

export async function POST(req: Request) {
  const b = await body<{ email?: string; code?: string }>(req);
  const email = normalizeEmail(String(b.email ?? ""));
  const user = await mutateDb((db) => {
    const u = db.users.find((x) => x.email === email);
    if (!u || !checkOtp(u, String(b.code ?? ""), "verify")) return null;
    u.verified = true;
    u.otp = undefined;
    u.lastLoginAt = new Date().toISOString();
    return u;
  });
  if (!user) return fail("That code is invalid or expired.");
  void sendEmail(user.email, "Welcome to Nivesh", emailLayout(`Welcome, ${user.name}!`, "Your account is ready. You have ₹10,00,000 of virtual cash to start paper trading."));
  const res = NextResponse.json({ ok: true });
  res.cookies.set(USER_COOKIE, userToken(user.id), userCookieOptions);
  return res;
}
