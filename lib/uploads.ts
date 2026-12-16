import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { del, list, put } from "@vercel/blob";
import { DATA_DIR } from "./json-file";

// Images go to Vercel Blob when BLOB_READ_WRITE_TOKEN is set, otherwise to the data folder.
export const blobEnabled = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
export const MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
};
export const MAX_UPLOAD = 4 * 1024 * 1024;

export interface UploadedFile {
  name: string;
  url: string;
  size: number;
  at: string;
}

export async function listUploads(): Promise<UploadedFile[]> {
  if (blobEnabled) {
    const { blobs } = await list({ prefix: "uploads/", limit: 1000 });
    return blobs
      .map((b) => ({ name: b.pathname.replace(/^uploads\//, ""), url: b.url, size: b.size, at: new Date(b.uploadedAt).toISOString() }))
      .sort((a, b) => b.at.localeCompare(a.at));
  }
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

export async function saveUpload(name: string, bytes: Buffer, contentType: string): Promise<string> {
  if (blobEnabled) {
    const blob = await put(`uploads/${name}`, bytes, { access: "public", contentType, addRandomSuffix: false });
    return blob.url;
  }
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), bytes);
  return `/uploads/${name}`;
}

export async function deleteUpload(name: string) {
  if (blobEnabled) {
    const { blobs } = await list({ prefix: `uploads/${name}`, limit: 5 });
    const hit = blobs.find((b) => b.pathname === `uploads/${name}`);
    if (hit) await del(hit.url);
    return;
  }
  await fs.rm(path.join(UPLOAD_DIR, name), { force: true });
}

/** Only allow our own generated file names — blocks path traversal. */
export function safeName(name: string) {
  return /^[a-z0-9-]+\.(png|jpe?g|webp|gif|avif)$/i.test(name) ? name : null;
}
