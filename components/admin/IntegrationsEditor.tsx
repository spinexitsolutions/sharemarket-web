"use client";

import { useState } from "react";
import { Icon } from "../ui/Icon";
import { Button, PageHeader, useToast } from "./shared";

type Values = Record<string, Record<string, unknown>>;
type Status = Record<string, boolean>;

interface FieldDef {
  key: string;
  label: string;
  type?: "text" | "secret" | "select" | "number";
  options?: [string, string][];
  placeholder?: string;
  help?: string;
  showIf?: (v: Record<string, unknown>) => boolean;
}

interface Service {
  id: string;
  name: string;
  icon: string;
  what: string;
  demo: string;
  link: [string, string];
  fields: FieldDef[];
}

const SERVICES: Service[] = [
  {
    id: "market",
    name: "Live market data",
    icon: "chart",
    what: "Real NSE/BSE prices for the ticker, markets board, stock pages, portfolio and alerts.",
    demo: "Without a provider, prices are simulated.",
    link: ["Twelve Data · Kite Connect", "https://twelvedata.com/pricing"],
    fields: [
      { key: "provider", label: "Provider", type: "select", options: [["simulated", "Simulated (no key)"], ["twelvedata", "Twelve Data"], ["kite", "Zerodha Kite Connect"]] },
      { key: "twelvedataKey", label: "Twelve Data API key", type: "secret", showIf: (v) => v.provider === "twelvedata", help: "Indian exchange data needs a Twelve Data plan that includes NSE/BSE. Candlestick history also comes from here." },
      { key: "kiteApiKey", label: "Kite API key", showIf: (v) => v.provider === "kite" },
      { key: "kiteAccessToken", label: "Kite access token", type: "secret", showIf: (v) => v.provider === "kite", help: "Kite access tokens expire every day at ~6 AM — paste a fresh one daily. Charts stay simulated with Kite." },
      { key: "cacheSeconds", label: "Refresh interval (seconds)", type: "number", showIf: (v) => v.provider !== "simulated", help: "How often to call the provider. Higher = fewer API credits used." },
    ],
  },
  {
    id: "razorpay",
    name: "Razorpay payments",
    icon: "wallet",
    what: "Accept UPI, cards and netbanking for subscription plans.",
    demo: "Without keys, checkout runs a demo payment flow.",
    link: ["Razorpay dashboard → API keys", "https://dashboard.razorpay.com/app/website-app-settings/api-keys"],
    fields: [
      { key: "keyId", label: "Key ID", placeholder: "rzp_test_…" },
      { key: "keySecret", label: "Key secret", type: "secret" },
    ],
  },
  {
    id: "resend",
    name: "Email (Resend)",
    icon: "mail",
    what: "Sign-up OTPs, password resets, price-alert emails and payment receipts.",
    demo: "Without a key, OTP codes are shown on screen.",
    link: ["resend.com/api-keys", "https://resend.com/api-keys"],
    fields: [
      { key: "apiKey", label: "API key", type: "secret", placeholder: "re_…" },
      { key: "from", label: "From address", placeholder: "Nivesh <hello@yourdomain.com>", help: "Must be on a domain verified in Resend. onboarding@resend.dev only delivers to your own address." },
    ],
  },
  {
    id: "gnews",
    name: "Market news (GNews)",
    icon: "doc",
    what: "Live Indian market headlines on the News page.",
    demo: "Without a key, the News page shows your blog posts.",
    link: ["gnews.io", "https://gnews.io"],
    fields: [
      { key: "apiKey", label: "API key", type: "secret" },
      { key: "query", label: "Search query", help: "Which stories to pull, e.g. sensex OR nifty" },
    ],
  },
  {
    id: "anthropic",
    name: "AI assistant (Claude)",
    icon: "brain",
    what: "Powers the AI research copilot with answers grounded in current prices.",
    demo: "Without a key, the assistant gives simple rule-based answers.",
    link: ["console.anthropic.com", "https://console.anthropic.com/settings/keys"],
    fields: [
      { key: "apiKey", label: "Anthropic API key", type: "secret", placeholder: "sk-ant-…" },
      {
        key: "model",
        label: "Model",
        type: "select",
        options: [["claude-opus-5-5", "Claude Opus 5.5 (best quality)"], ["claude-sonnet-5-5", "Claude Sonnet 5.5 (faster, cheaper)"], ["claude-haiku-5-5", "Claude Haiku 5.5 (cheapest)"]],
      },
    ],
  },
  {
    id: "analytics",
    name: "Google Analytics",
    icon: "target",
    what: "Visitor analytics on every public page.",
    demo: "Off until a Measurement ID is added.",
    link: ["analytics.google.com", "https://analytics.google.com"],
    fields: [{ key: "gaId", label: "Measurement ID", placeholder: "G-XXXXXXXXXX" }],
  },
];

function ServiceCard({ s, initial, connected, onSaved }: { s: Service; initial: Record<string, unknown>; connected: boolean; onSaved: (v: Values, st: Status) => void }) {
  const [v, setV] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const toast = useToast();
  const dirty = JSON.stringify(v) !== JSON.stringify(initial);

  async function save() {
    setSaving(true);
    const res = await fetch("/api/admin/integrations", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ section: s.id, values: v }) });
    const out = await res.json();
    setSaving(false);
    if (res.ok) {
      setV(out.values[s.id]);
      onSaved(out.values, out.status);
      toast.show(`${s.name} saved`);
    } else toast.show(out.error ?? "Save failed", false);
  }

  async function test() {
    setTesting(true);
    setResult(null);
    const res = await fetch("/api/admin/integrations/test", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ section: s.id }) });
    setResult(await res.json());
    setTesting(false);
  }

  return (
    <div className="bezel">
      <div className="bezel-core flex h-full flex-col p-6">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/[0.04] text-up hairline">
            <Icon name={s.icon} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-medium">{s.name}</p>
              <span className={`flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] ${connected ? "bg-up/10 text-up" : "bg-[#ffd27a]/10 text-[#ffd27a]"}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-up" : "bg-[#ffd27a]"}`} />
                {connected ? "Connected" : "Demo mode"}
              </span>
            </div>
            <p className="mt-1 text-sm text-mute">{s.what}</p>
            {!connected && <p className="mt-1 text-xs text-mute/80">{s.demo}</p>}
          </div>
        </div>
        <div className="mt-6 space-y-4">
          {s.fields.filter((f) => !f.showIf || f.showIf(v)).map((f) => (
            <label key={f.key} className="block">
              <span className="mb-1.5 block text-xs font-medium text-bone/70">{f.label}</span>
              {f.type === "select" ? (
                <select className="field" value={String(v[f.key] ?? "")} onChange={(e) => setV({ ...v, [f.key]: e.target.value })}>
                  {f.options!.map(([val, l]) => <option key={val} value={val}>{l}</option>)}
                </select>
              ) : (
                <input
                  className="field font-mono text-[13px]"
                  type={f.type === "number" ? "number" : "text"}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={f.type === "secret" ? "Paste key here" : f.placeholder}
                  value={String(v[f.key] ?? "")}
                  onFocus={(e) => f.type === "secret" && String(v[f.key] ?? "").startsWith("••••") && e.currentTarget.select()}
                  onChange={(e) => setV({ ...v, [f.key]: f.type === "number" ? Number(e.target.value) : e.target.value })}
                />
              )}
              {f.help && <span className="mt-1.5 block text-xs text-mute">{f.help}</span>}
            </label>
          ))}
        </div>
        {result && <p className={`mt-4 rounded-xl px-3 py-2 text-xs ${result.ok ? "bg-up/10 text-up" : "bg-down/10 text-down"}`}>{result.message}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
          <Button variant="primary" onClick={save} disabled={!dirty || saving}>{saving ? "Saving…" : "Save"}</Button>
          <Button onClick={test} disabled={testing || dirty}>{testing ? "Testing…" : "Test connection"}</Button>
          <a href={s.link[1]} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 text-xs text-mute hover:text-bone">
            Get key: {s.link[0]} <Icon name="external" className="h-3 w-3" />
          </a>
        </div>
      </div>
      {toast.node}
    </div>
  );
}

export function IntegrationsEditor({ initial, initialStatus }: { initial: Values; initialStatus: Status }) {
  const [values, setValues] = useState(initial);
  const [status, setStatus] = useState(initialStatus);
  const count = Object.values(status).filter(Boolean).length;
  return (
    <div>
      <PageHeader
        title="Integrations & API keys"
        description="Paste your API keys to switch each feature from demo mode to live. Keys are stored on the server only and never sent to visitors."
      >
        <span className="rounded-full bg-white/[0.05] px-4 py-2 text-sm hairline">{count} / {SERVICES.length} connected</span>
      </PageHeader>
      <div className="grid gap-5 xl:grid-cols-2">
        {SERVICES.map((s) => (
          <ServiceCard
            key={s.id}
            s={s}
            initial={values[s.id] ?? {}}
            connected={Boolean(status[s.id])}
            onSaved={(v, st) => {
              setValues(v);
              setStatus(st);
            }}
          />
        ))}
      </div>
      <p className="mt-8 text-xs text-mute">Tip: on production servers you can also set keys as environment variables (see .env.example) — those take priority over values saved here.</p>
    </div>
  );
}
