import { NextResponse } from "next/server";
import { body, fail } from "@/lib/api";
import { issueOtp } from "@/lib/otp";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { USER_COOKIE, userCookieOptions, userToken } from "@/lib/userAuth";
import { mutateDb, normalizeEmail, verifyPassword } from "@/lib/users";

export async function POST(req: Request) {
  if (!rateLimit(`login:${clientIp(req)}`, 15, 15 * 60_000)) return fail("Too many attempts. Try again in 15 minutes.", 429);
  const b = await body<{ email?: string; password?: string }>(req);
  const email = normalizeEmail(String(b.email ?? ""));
  const result = await mutateDb(async (db) => {
    const u = db.users.find((x) => x.email === email);
    if (!u || !verifyPassword(String(b.password ?? ""), u.passwordHash)) return { error: "Incorrect email or password." };
    if (u.disabled) return { error: "This account has been disabled." };
    if (!u.verified) return { needsVerification: true as const, ...(await issueOtp(u, "verify")) };
    u.lastLoginAt = new Date().toISOString();
    return { userId: u.id };
  });
  if ("error" in result) return fail(result.error!, 401);
  if ("needsVerification" in result) return NextResponse.json({ ok: true, ...result });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(USER_COOKIE, userToken(result.userId), userCookieOptions);
  return res;
}
