"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import type { Field } from "@/lib/schema";
import { EXPO } from "../ui/motion";

export async function saveKey(key: string, value: unknown) {
  const res = await fetch("/api/admin/content", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, value }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Save failed");
  return data.value;
}

export function useToast() {
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);
  const node = (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.5, ease: EXPO }}
          className={`fixed bottom-6 right-6 z-50 rounded-full px-5 py-3 text-sm shadow-2xl hairline backdrop-blur-xl ${
            toast.ok ? "bg-up/15 text-up" : "bg-down/15 text-down"
          }`}
        >
          {toast.msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
  return { show: (msg: string, ok = true) => setToast({ msg, ok }), node };
}

export function PageHeader({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <h1 className="text-3xl font-medium tracking-tight">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-mute">{description}</p>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function Button({
  children,
  onClick,
  variant = "ghost",
  disabled,
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "danger";
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  const v =
    variant === "primary"
      ? "bg-bone text-ink hover:bg-white"
      : variant === "danger"
        ? "bg-down/10 text-down hover:bg-down/20"
        : "bg-white/[0.05] text-bone hover:bg-white/[0.09] hairline";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 ${v}`}
    >
      {children}
    </button>
  );
}

export function FieldInput({ field, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  const id = `f-${field.name}`;
  let input: React.ReactNode;
  switch (field.type) {
    case "textarea":
      input = <textarea id={id} rows={field.rows ?? 4} className="field resize-y leading-relaxed" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
      break;
    case "number":
      input = (
        <input
          id={id}
          type="number"
          step="any"
          className="field"
          value={value === undefined || value === null ? "" : String(value)}
          onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))}
        />
      );
      break;
    case "boolean":
      input = (
        <button
          id={id}
          type="button"
          onClick={() => onChange(!value)}
          className={`relative h-7 w-12 rounded-full transition-colors duration-300 ${value ? "bg-up" : "bg-white/10"}`}
          aria-pressed={Boolean(value)}
        >
          <span className={`absolute left-0 top-1 h-5 w-5 rounded-full bg-white transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${value ? "translate-x-6" : "translate-x-1"}`} />
        </button>
      );
      break;
    case "select":
      input = (
        <select id={id} className="field" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>
          {field.options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
      break;
    case "image":
      input = <ImageInput id={id} value={String(value ?? "")} onChange={onChange} />;
      break;
    case "date":
      input = <input id={id} type="date" className="field" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
      break;
    default:
      input = <input id={id} type={field.type === "url" ? "url" : "text"} className="field" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
  }
  return (
    <div className={field.full ? "md:col-span-2" : ""}>
      <label htmlFor={id} className="mb-2 block text-xs font-medium text-bone/70">
        {field.label}
      </label>
      {input}
      {field.help && <p className="mt-1.5 text-xs text-mute">{field.help}</p>}
    </div>
  );
}

function ImageInput({ id, value, onChange }: { id: string; value: string; onChange: (v: unknown) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <div className="flex gap-3">
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="h-12 w-16 shrink-0 rounded-lg object-cover hairline" />
      )}
      <div className="flex-1">
        <div className="flex gap-2">
          <input id={id} className="field" placeholder="https://… or upload" value={value} onChange={(e) => onChange(e.target.value)} />
          <label className="flex shrink-0 cursor-pointer items-center rounded-xl bg-white/[0.06] px-4 text-sm hover:bg-white/10">
            {busy ? "…" : "Upload"}
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setBusy(true);
                setErr("");
                const fd = new FormData();
                fd.append("file", f);
                const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
                const out = await res.json().catch(() => ({}));
                if (res.ok) onChange(out.url);
                else setErr(out.error ?? "Upload failed");
                setBusy(false);
              }}
            />
          </label>
        </div>
        {err && <p className="mt-1 text-xs text-down">{err}</p>}
      </div>
    </div>
  );
}

export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);
}
