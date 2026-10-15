"use client";

import { Reorder } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SECTION_LABELS } from "@/lib/schema";
import type { Settings } from "@/lib/types";
import { Button, PageHeader, saveKey, useToast } from "./shared";

export function SectionsEditor({ settings }: { settings: Settings }) {
  const router = useRouter();
  const [sections, setSections] = useState(settings.sections);
  const [saved, setSaved] = useState(settings.sections);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const dirty = JSON.stringify(sections) !== JSON.stringify(saved);

  async function save() {
    setSaving(true);
    try {
      const next = (await saveKey("settings", { ...settings, sections })) as Settings;
      setSaved(next.sections);
      toast.show("Home page layout updated");
      router.refresh();
    } catch (e) {
      toast.show((e as Error).message, false);
    }
    setSaving(false);
  }

  async function reset() {
    if (!confirm("Reset ALL website content to the original demo content? This cannot be undone.")) return;
    await fetch("/api/admin/reset", { method: "POST" });
    toast.show("Content reset to defaults");
    router.refresh();
    location.reload();
  }

  return (
    <div className="max-w-3xl">
      <PageHeader title="Sections & order" description="Drag to reorder home page sections and toggle them on or off. The hero always comes first.">
        <Button onClick={() => setSections(saved)} disabled={!dirty}>
          Discard
        </Button>
        <Button variant="primary" onClick={save} disabled={!dirty || saving}>
          {saving ? "Saving…" : "Save layout"}
        </Button>
      </PageHeader>
      <div className="bezel">
        <div className="bezel-core p-2">
          <div className="flex items-center gap-4 rounded-2xl px-4 py-3.5 text-sm opacity-60">
            <span className="w-5 text-mute">⋮⋮</span>
            <span className="flex-1 font-medium">Hero (fixed)</span>
          </div>
          <Reorder.Group axis="y" values={sections} onReorder={setSections} className="space-y-1">
            {sections.map((s, i) => (
              <Reorder.Item key={s.id} value={s} className="flex cursor-grab items-center gap-4 rounded-2xl bg-white/[0.02] px-4 py-3.5 text-sm hairline active:cursor-grabbing">
                <span className="w-5 text-mute">⋮⋮</span>
                <span className="font-mono text-xs text-mute">{String(i + 1).padStart(2, "0")}</span>
                <span className={`flex-1 font-medium ${s.enabled ? "" : "text-mute line-through"}`}>{SECTION_LABELS[s.id] ?? s.id}</span>
                <button
                  type="button"
                  onClick={() => setSections((list) => list.map((x) => (x.id === s.id ? { ...x, enabled: !x.enabled } : x)))}
                  className={`relative h-7 w-12 rounded-full transition-colors duration-300 ${s.enabled ? "bg-up" : "bg-white/10"}`}
                  aria-label={`Toggle ${s.id}`}
                >
                  <span className={`absolute left-0 top-1 h-5 w-5 rounded-full bg-white transition-transform duration-300 ${s.enabled ? "translate-x-6" : "translate-x-1"}`} />
                </button>
              </Reorder.Item>
            ))}
          </Reorder.Group>
        </div>
      </div>

      <div className="mt-12 rounded-[2rem] border border-down/20 p-6">
        <p className="font-medium text-down">Danger zone</p>
        <p className="mt-1 text-sm text-mute">Restore every page, post and setting to the original demo content.</p>
        <div className="mt-4">
          <Button variant="danger" onClick={reset}>
            Reset all content
          </Button>
        </div>
      </div>
      {toast.node}
    </div>
  );
}
