import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { getContent, saveContentKey } from "@/lib/store";
import { collections, singletons } from "@/lib/schema";
import type { Content, ContentKey } from "@/lib/types";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });

export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  return NextResponse.json(await getContent());
}

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "post";
}

export async function PUT(req: Request) {
  if (!(await isAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const key = body?.key as ContentKey;
  let value = body?.value;

  const isSingleton = key in singletons || key === "settings";
  const isCollection = key in collections;
  if (!isSingleton && !isCollection) {
    return NextResponse.json({ error: "Unknown content key" }, { status: 400 });
  }

  if (isCollection) {
    if (!Array.isArray(value)) return NextResponse.json({ error: "Expected a list" }, { status: 400 });
    value = value.map((item: Record<string, unknown>) => ({ ...item, id: String(item.id || crypto.randomUUID()) }));
    if (key === "posts" || key === "pages") {
      const seen = new Set<string>();
      for (const p of value as { slug: string; title: string }[]) {
        let slug = slugify(p.slug || p.title);
        while (seen.has(slug)) slug += "-2";
        seen.add(slug);
        p.slug = slug;
      }
    }
  } else if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return NextResponse.json({ error: "Expected an object" }, { status: 400 });
  }

  const next = await saveContentKey(key, value as Content[typeof key]);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, value: next[key] });
}
