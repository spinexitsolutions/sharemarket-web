import "server-only";
import { promises as fs } from "fs";
import path from "path";

/**
 * Tiny JSON document store with three backends, picked automatically:
 *  1. Redis over REST (Upstash / Vercel's Redis integration) — durable on serverless hosts.
 *  2. /tmp on Vercel without Redis — works, but resets whenever the function cold-starts.
 *  3. The local ./data folder — the default for `npm start` on a VPS.
 */

const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
const PREFIX = process.env.STORE_PREFIX || "nivesh:";

export const storageMode: "redis" | "ephemeral" | "disk" = REDIS_URL && REDIS_TOKEN ? "redis" : process.env.VERCEL ? "ephemeral" : "disk";

export const DATA_DIR = storageMode === "ephemeral" ? "/tmp/nivesh-data" : path.join(process.cwd(), "data");

async function redis(command: (string | number)[]) {
  const res = await fetch(REDIS_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  const out = (await res.json().catch(() => ({}))) as { result?: unknown; error?: string };
  if (!res.ok || out.error) throw new Error(`Redis: ${out.error ?? res.status}`);
  return out.result;
}

export async function readJson<T>(file: string): Promise<T | null> {
  try {
    if (storageMode === "redis") {
      const v = await redis(["GET", PREFIX + file]);
      return typeof v === "string" ? (JSON.parse(v) as T) : null;
    }
    return JSON.parse(await fs.readFile(path.join(DATA_DIR, file), "utf8")) as T;
  } catch (e) {
    if (storageMode === "redis") console.error("[store] read failed", file, (e as Error).message);
    return null;
  }
}

export async function writeJson(file: string, data: unknown) {
  if (storageMode === "redis") {
    await redis(["SET", PREFIX + file, JSON.stringify(data)]);
    return;
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  const full = path.join(DATA_DIR, file);
  const tmp = `${full}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, full);
}

export async function deleteJson(file: string) {
  if (storageMode === "redis") {
    await redis(["DEL", PREFIX + file]);
    return;
  }
  await fs.rm(path.join(DATA_DIR, file), { force: true });
}

// One write queue per process so concurrent requests never interleave writes.
let queue: Promise<unknown> = Promise.resolve();
export function serialize<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}
