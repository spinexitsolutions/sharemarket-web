import { NextResponse } from "next/server";
import { addLead } from "@/lib/store";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = String(body?.email ?? "").trim().slice(0, 200);
  if (!EMAIL.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  const type = body?.type === "contact" ? "contact" : "newsletter";
  await addLead({
    type,
    email,
    name: body?.name ? String(body.name).slice(0, 120) : undefined,
    message: body?.message ? String(body.message).slice(0, 2000) : undefined,
  });
  return NextResponse.json({ ok: true });
}
