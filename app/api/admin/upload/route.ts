import path from "path";
import { fail, json } from "@/lib/api";
import { isAdmin } from "@/lib/auth";
import { deleteUpload, listUploads, MAX_UPLOAD, MIME, safeName, saveUpload } from "@/lib/uploads";

export async function GET() {
  if (!(await isAdmin())) return fail("Unauthorized", 401);
  return json(await listUploads());
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return fail("Unauthorized", 401);
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return fail("No file uploaded.");
  const ext = path.extname(file.name).toLowerCase();
  if (!MIME[ext] || !file.type.startsWith("image/")) return fail("Only PNG, JPG, WEBP, GIF or AVIF images are allowed.");
  if (file.size > MAX_UPLOAD) return fail("Images must be under 4 MB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  const name = `${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}${ext === ".jpeg" ? ".jpg" : ext}`;
  try {
    return json({ ok: true, url: await saveUpload(name, bytes, MIME[ext]) });
  } catch (e) {
    return fail(`Upload failed: ${(e as Error).message}`, 500);
  }
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) return fail("Unauthorized", 401);
  const name = safeName(new URL(req.url).searchParams.get("name") ?? "");
  if (!name) return fail("Bad file name");
  await deleteUpload(name);
  return json({ ok: true });
}
