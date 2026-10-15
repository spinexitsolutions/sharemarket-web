import { body, EMAIL_RE, fail, json } from "@/lib/api";
import { issueOtp } from "@/lib/otp";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { mutateDb, newUser, normalizeEmail } from "@/lib/users";

export async function POST(req: Request) {
  if (!rateLimit(`signup:${clientIp(req)}`, 10, 60 * 60_000)) return fail("Too many sign-ups from this network. Try later.", 429);
  const b = await body<{ name?: string; email?: string; password?: string }>(req);
  const email = normalizeEmail(String(b.email ?? ""));
  const password = String(b.password ?? "");
  if (!EMAIL_RE.test(email)) return fail("Please enter a valid email.");
  if (password.length < 8) return fail("Password must be at least 8 characters.");

  const result = await mutateDb(async (db) => {
    const existing = db.users.find((u) => u.email === email);
    if (existing?.verified) return { error: "An account with this email already exists. Please log in." };
    const user = newUser(String(b.name ?? ""), email, password);
    if (existing) Object.assign(existing, { name: user.name, passwordHash: user.passwordHash });
    else db.users.push(user);
    return issueOtp(existing ?? user, "verify");
  });
  if ("error" in result) return fail(result.error!, 409);
  return json({ ok: true, needsVerification: true, ...result });
}
