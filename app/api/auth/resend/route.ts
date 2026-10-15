import { body, fail, json } from "@/lib/api";
import { issueOtp } from "@/lib/otp";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { mutateDb, normalizeEmail } from "@/lib/users";

export async function POST(req: Request) {
  if (!rateLimit(`otp:${clientIp(req)}`, 6, 15 * 60_000)) return fail("Too many codes requested. Wait a few minutes.", 429);
  const b = await body<{ email?: string; purpose?: string }>(req);
  const purpose = b.purpose === "reset" ? "reset" : "verify";
  const email = normalizeEmail(String(b.email ?? ""));
  const result = await mutateDb(async (db) => {
    const u = db.users.find((x) => x.email === email);
    return u ? issueOtp(u, purpose) : null;
  });
  // Same response whether or not the account exists, so emails can't be enumerated.
  return json({ ok: true, ...(result ?? {}) });
}
