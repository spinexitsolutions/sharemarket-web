import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { resetContent } from "@/lib/store";

export async function POST() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await resetContent();
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
