import "server-only";
import { readJson, serialize, writeJson } from "./json-file";

export type MarketProvider = "simulated" | "twelvedata" | "kite";

export interface Integrations {
  market: { provider: MarketProvider; twelvedataKey: string; kiteApiKey: string; kiteAccessToken: string; cacheSeconds: number };
  razorpay: { keyId: string; keySecret: string };
  resend: { apiKey: string; from: string };
  gnews: { apiKey: string; query: string };
  anthropic: { apiKey: string; model: string };
  analytics: { gaId: string };
}

export const SECRET_FIELDS: Record<string, string[]> = {
  market: ["twelvedataKey", "kiteAccessToken"],
  razorpay: ["keySecret"],
  resend: ["apiKey"],
  gnews: ["apiKey"],
  anthropic: ["apiKey"],
  analytics: [],
};

const DEFAULTS: Integrations = {
  market: { provider: "simulated", twelvedataKey: "", kiteApiKey: "", kiteAccessToken: "", cacheSeconds: 15 },
  razorpay: { keyId: "", keySecret: "" },
  resend: { apiKey: "", from: "Nivesh <onboarding@resend.dev>" },
  gnews: { apiKey: "", query: "indian stock market OR sensex OR nifty" },
  anthropic: { apiKey: "", model: "claude-opus-5-5" },
  analytics: { gaId: "" },
};

const FILE = "integrations.json";
let cache: { at: number; value: Integrations } | null = null;

export async function getIntegrations(): Promise<Integrations> {
  if (cache && Date.now() - cache.at < 2000) return cache.value;
  const saved = (await readJson<Partial<Integrations>>(FILE)) ?? {};
  const value = Object.fromEntries(
    Object.entries(DEFAULTS).map(([k, v]) => [k, { ...v, ...((saved as Record<string, object>)[k] ?? {}) }]),
  ) as unknown as Integrations;
  // Environment variables win over the admin panel so production secrets can live outside the disk.
  const env = process.env;
  if (env.TWELVEDATA_API_KEY) value.market.twelvedataKey = env.TWELVEDATA_API_KEY;
  if (env.RAZORPAY_KEY_ID) value.razorpay.keyId = env.RAZORPAY_KEY_ID;
  if (env.RAZORPAY_KEY_SECRET) value.razorpay.keySecret = env.RAZORPAY_KEY_SECRET;
  if (env.RESEND_API_KEY) value.resend.apiKey = env.RESEND_API_KEY;
  if (env.GNEWS_API_KEY) value.gnews.apiKey = env.GNEWS_API_KEY;
  if (env.ANTHROPIC_API_KEY) value.anthropic.apiKey = env.ANTHROPIC_API_KEY;
  cache = { at: Date.now(), value };
  return value;
}

export function mask(v: string) {
  if (!v) return "";
  return `••••••••${v.slice(-4)}`;
}

/** Version safe to send to the admin UI: secrets are masked. */
export async function getMaskedIntegrations() {
  const all = await getIntegrations();
  const out: Record<string, Record<string, unknown>> = {};
  for (const [section, values] of Object.entries(all)) {
    out[section] = { ...values };
    for (const f of SECRET_FIELDS[section] ?? []) out[section][f] = mask(String(values[f as keyof typeof values] ?? ""));
  }
  return out;
}

export async function saveIntegrationSection(section: keyof Integrations, input: Record<string, unknown>) {
  return serialize(async () => {
    const saved = ((await readJson<Record<string, Record<string, unknown>>>(FILE)) ?? {}) as Record<string, Record<string, unknown>>;
    const current = { ...(DEFAULTS[section] as unknown as Record<string, unknown>), ...(saved[section] ?? {}) };
    const next: Record<string, unknown> = { ...current };
    for (const key of Object.keys(DEFAULTS[section])) {
      if (!(key in input)) continue;
      const v = input[key];
      // A masked value coming back means "unchanged".
      if (typeof v === "string" && v.startsWith("••••")) continue;
      next[key] = typeof (DEFAULTS[section] as unknown as Record<string, unknown>)[key] === "number" ? Number(v) || 0 : typeof v === "string" ? v.trim() : v;
    }
    saved[section] = next;
    await writeJson(FILE, saved);
    cache = null;
  });
}

export async function integrationStatus() {
  const i = await getIntegrations();
  return {
    market: i.market.provider === "twelvedata" ? Boolean(i.market.twelvedataKey) : i.market.provider === "kite" ? Boolean(i.market.kiteApiKey && i.market.kiteAccessToken) : false,
    razorpay: Boolean(i.razorpay.keyId && i.razorpay.keySecret),
    resend: Boolean(i.resend.apiKey),
    gnews: Boolean(i.gnews.apiKey),
    anthropic: Boolean(i.anthropic.apiKey),
    analytics: Boolean(i.analytics.gaId),
  };
}
