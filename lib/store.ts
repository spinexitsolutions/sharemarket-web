import "server-only";
import { promises as fs } from "fs";
import path from "path";
import type { Content, ContentKey, Lead } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const CONTENT_FILE = path.join(DATA_DIR, "content.json");
const SEED_FILE = path.join(DATA_DIR, "seed.json");
const LEADS_FILE = path.join(DATA_DIR, "leads.json");

// Serialise writes so concurrent admin saves never interleave.
let writeQueue: Promise<unknown> = Promise.resolve();
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task, task);
  writeQueue = run.catch(() => undefined);
  return run;
}

async function readJson<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch {
    return null;
  }
}

async function writeJson(file: string, data: unknown) {
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, file);
}

export async function getContent(): Promise<Content> {
  const seed = (await readJson<Content>(SEED_FILE))!;
  const saved = await readJson<Partial<Content>>(CONTENT_FILE);
  // Merge so newly added seed keys show up for existing installs.
  return { ...seed, ...(saved ?? {}) } as Content;
}

export async function saveContentKey<K extends ContentKey>(key: K, value: Content[K]) {
  return enqueue(async () => {
    const current = await getContent();
    const next = { ...current, [key]: value };
    await writeJson(CONTENT_FILE, next);
    return next;
  });
}

export async function resetContent() {
  return enqueue(async () => {
    await fs.rm(CONTENT_FILE, { force: true });
  });
}

export async function getLeads(): Promise<Lead[]> {
  return (await readJson<Lead[]>(LEADS_FILE)) ?? [];
}

export async function addLead(lead: Omit<Lead, "id" | "createdAt">) {
  return enqueue(async () => {
    const leads = await getLeads();
    const entry: Lead = { ...lead, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    leads.unshift(entry);
    await writeJson(LEADS_FILE, leads.slice(0, 5000));
    return entry;
  });
}

export async function deleteLead(id: string) {
  return enqueue(async () => {
    const leads = (await getLeads()).filter((l) => l.id !== id);
    await writeJson(LEADS_FILE, leads);
  });
}
