import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { DATA_DIR } from "./json-file";

export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
export const MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
};
export const MAX_UPLOAD = 5 * 1024 * 1024;

export async function listUploads() {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const names = await fs.readdir(UPLOAD_DIR);
  const files = await Promise.all(
    names.filter((n) => MIME[path.extname(n).toLowerCase()]).map(async (name) => {
      const st = await fs.stat(path.join(UPLOAD_DIR, name));
      return { name, url: `/uploads/${name}`, size: st.size, at: st.mtime.toISOString() };
    }),
  );
  return files.sort((a, b) => b.at.localeCompare(a.at));
}

/** Only allow our own generated file names — blocks path traversal. */
export function safeName(name: string) {
  return /^[a-z0-9-]+\.(png|jpe?g|webp|gif|avif)$/i.test(name) ? name : null;
}
