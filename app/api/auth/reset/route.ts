import { NextResponse } from "next/server";
import { body, fail } from "@/lib/api";
import { USER_COOKIE, userCookieOptions, userToken } from "@/lib/userAuth";
import { checkOtp, hashPassword, mutateDb, normalizeEmail } from "@/lib/users";

export async function POST(req: Request) {
  const b = await body<{ email?: string; code?: string; password?: string }>(req);
  const password = String(b.password ?? "");
  if (password.length < 8) return fail("Password must be at least 8 characters.");
  const email = normalizeEmail(String(b.email ?? ""));
  const user = await mutateDb((db) => {
    const u = db.users.find((x) => x.email === email);
    if (!u || !checkOtp(u, String(b.code ?? ""), "reset")) return null;
    u.passwordHash = hashPassword(password);
    u.verified = true;
    u.otp = undefined;
    return u;
  });
  if (!user) return fail("That code is invalid or expired.");
  const res = NextResponse.json({ ok: true });
  res.cookies.set(USER_COOKIE, userToken(user.id), userCookieOptions);
  return res;
}
