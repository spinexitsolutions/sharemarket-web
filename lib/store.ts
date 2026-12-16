import "server-only";
import { deleteJson, readJson, serialize, writeJson } from "./json-file";
import type { Content, ContentKey, Lead } from "./types";
import seedJson from "../data/seed.json";

const CONTENT_FILE = "content.json";
const LEADS_FILE = "leads.json";

export async function getContent(): Promise<Content> {
  // The seed ships inside the bundle so it is always available, on any host.
  const seed = structuredClone(seedJson) as unknown as Content;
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
    await deleteJson(CONTENT_FILE);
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
