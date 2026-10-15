import { body, fail, json } from "@/lib/api";
import { issueOtp } from "@/lib/otp";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { mutateDb, normalizeEmail } from "@/lib/users";

export async function POST(req: Request) {
  if (!rateLimit(`forgot:${clientIp(req)}`, 6, 15 * 60_000)) return fail("Too many requests. Wait a few minutes.", 429);
  const email = normalizeEmail(String((await body<{ email?: string }>(req)).email ?? ""));
  const result = await mutateDb(async (db) => {
    const u = db.users.find((x) => x.email === email);
    return u ? issueOtp(u, "reset") : null;
  });
  return json({ ok: true, ...(result ?? {}) });
}
