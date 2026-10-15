import { NextResponse } from "next/server";
import { checkPassword, createSessionToken, isAdmin, SESSION_COOKIE, sessionCookieOptions, setAdminPassword } from "@/lib/auth";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const next = String(body?.next ?? "");
  if (!(await checkPassword(String(body?.current ?? "")))) return NextResponse.json({ error: "Current password is wrong." }, { status: 400 });
  if (next.length < 8) return NextResponse.json({ error: "New password must be at least 8 characters." }, { status: 400 });
  await setAdminPassword(next);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await createSessionToken(), sessionCookieOptions);
  return res;
}
