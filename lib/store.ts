import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { DATA_DIR, readJson, serialize, writeJson } from "./json-file";
import type { Content, ContentKey, Lead } from "./types";

const CONTENT_FILE = "content.json";
const SEED_FILE = "seed.json";
const LEADS_FILE = "leads.json";

export async function getContent(): Promise<Content> {
  const seed = (await readJson<Content>(SEED_FILE))!;
  const saved = await readJson<Partial<Content>>(CONTENT_FILE);
  // Merge so newly added seed keys (and new home sections) show up for existing installs.
  const merged = { ...seed, ...(saved ?? {}) } as Content;
  merged.settings = { ...seed.settings, ...(saved?.settings ?? {}) };
  const have = new Set(merged.settings.sections.map((x) => x.id));
  merged.settings.sections = [...merged.settings.sections, ...seed.settings.sections.filter((x) => !have.has(x.id))];
  return merged;
}

export async function saveContentKey<K extends ContentKey>(key: K, value: Content[K]) {
  return serialize(async () => {
    const current = await getContent();
    const next = { ...current, [key]: value };
    await writeJson(CONTENT_FILE, next);
    return next;
  });
}

export async function resetContent() {
  return serialize(async () => {
    await fs.rm(path.join(DATA_DIR, CONTENT_FILE), { force: true });
  });
}

export async function getLeads(): Promise<Lead[]> {
  return (await readJson<Lead[]>(LEADS_FILE)) ?? [];
}

export async function addLead(lead: Omit<Lead, "id" | "createdAt">) {
  return serialize(async () => {
    const leads = await getLeads();
    const entry: Lead = { ...lead, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    leads.unshift(entry);
    await writeJson(LEADS_FILE, leads.slice(0, 5000));
    return entry;
  });
}

export async function deleteLead(id: string) {
  return serialize(async () => {
    const leads = (await getLeads()).filter((l) => l.id !== id);
    await writeJson(LEADS_FILE, leads);
  });
}
