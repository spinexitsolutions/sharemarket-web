"use client";

import { Reorder } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CollectionSchema } from "@/lib/schema";
import { Icon } from "../ui/Icon";
import { Button, FieldInput, PageHeader, saveKey, useToast, useUnsavedWarning } from "./shared";

type Item = Record<string, unknown> & { id: string };

export function CollectionEditor({ contentKey, schema, initial }: { contentKey: string; schema: CollectionSchema; initial: Item[] }) {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>(initial);
  const [saved, setSaved] = useState<Item[]>(initial);
  const [selected, setSelected] = useState<string | null>(initial[0]?.id ?? null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const dirty = JSON.stringify(items) !== JSON.stringify(saved);
  useUnsavedWarning(dirty);

  const current = items.find((i) => i.id === selected);

  function update(field: string, v: unknown) {
    setItems((list) => list.map((i) => (i.id === selected ? { ...i, [field]: v } : i)));
  }

  function add() {
    const item = { ...schema.newItem, id: crypto.randomUUID() } as Item;
    setItems((l) => [item, ...l]);
    setSelected(item.id);
  }

  function duplicate() {
    if (!current) return;
    const copy = { ...current, id: crypto.randomUUID() } as Item;
    if ("slug" in copy) copy.slug = `${copy.slug}-copy`;
    setItems((l) => {
      const idx = l.findIndex((i) => i.id === current.id);
      return [...l.slice(0, idx + 1), copy, ...l.slice(idx + 1)];
    });
    setSelected(copy.id);
  }

  function remove() {
    if (!current || !confirm(`Delete "${String(current[schema.titleField] ?? "item")}"?`)) return;
    const idx = items.findIndex((i) => i.id === current.id);
    const next = items.filter((i) => i.id !== current.id);
    setItems(next);
    setSelected(next[Math.max(0, idx - 1)]?.id ?? null);
  }

  async function save() {
    setSaving(true);
    try {
      const next = (await saveKey(contentKey, items)) as Item[];
      setItems(next);
      setSaved(next);
      toast.show("Saved — live on the website");
      router.refresh();
    } catch (e) {
      toast.show((e as Error).message, false);
    }
    setSaving(false);
  }

  return (
    <div>
      <PageHeader title={schema.label} description={schema.description}>
        <Button onClick={add}>
          <Icon name="plus" className="h-4 w-4" /> Add new
        </Button>
        <Button onClick={() => setItems(saved)} disabled={!dirty}>
          Discard
        </Button>
        <Button variant="primary" onClick={save} disabled={!dirty || saving}>
          {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
        </Button>
      </PageHeader>

      <div className="grid gap-5 lg:grid-cols-[20rem_1fr]">
        <div className="bezel self-start">
          <div className="bezel-core p-2">
            <p className="px-3 pb-2 pt-2 text-[10px] uppercase tracking-[0.2em] text-mute">
              {items.length} items · drag to reorder
            </p>
            <Reorder.Group axis="y" values={items} onReorder={setItems} className="max-h-[65vh] space-y-1 overflow-y-auto">
              {items.map((item) => (
                <Reorder.Item
                  key={item.id}
                  value={item}
                  className={`flex cursor-grab items-center gap-3 rounded-2xl px-3 py-2.5 text-sm active:cursor-grabbing ${
                    item.id === selected ? "bg-white/[0.07]" : "hover:bg-white/[0.03]"
                  }`}
                  onClick={() => setSelected(item.id)}
                >
                  <span className="text-mute">⋮⋮</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{String(item[schema.titleField] || "Untitled")}</p>
                    {schema.subtitleField && <p className="truncate text-xs text-mute">{String(item[schema.subtitleField] ?? "")}</p>}
                  </div>
                  {"published" in item && (
                    <span className={`h-2 w-2 shrink-0 rounded-full ${item.published ? "bg-up" : "bg-white/20"}`} title={item.published ? "Published" : "Draft"} />
                  )}
                </Reorder.Item>
              ))}
            </Reorder.Group>
            {!items.length && <p className="p-6 text-center text-sm text-mute">Nothing here yet.</p>}
          </div>
        </div>

        {current ? (
          <div className="bezel self-start">
            <div className="bezel-core p-6 md:p-8">
              <div className="mb-6 flex items-center justify-between gap-4">
                <p className="truncate text-lg font-medium">{String(current[schema.titleField] || "Untitled")}</p>
                <div className="flex gap-2">
                  {contentKey === "posts" && Boolean(current.published) && (
                    <a href={`/blog/${current.slug}`} target="_blank" className="rounded-full bg-white/[0.05] p-2 text-bone/70 hover:text-bone" title="View post">
                      <Icon name="external" className="h-4 w-4" />
                    </a>
                  )}
                  <Button onClick={duplicate}>Duplicate</Button>
                  <Button variant="danger" onClick={remove}>
                    <Icon name="trash" className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                {schema.fields.map((f) => (
                  <FieldInput key={f.name} field={f} value={current[f.name]} onChange={(v) => update(f.name, v)} />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center rounded-[2rem] p-16 text-sm text-mute hairline">Select an item or add a new one.</div>
        )}
      </div>
      {toast.node}
    </div>
  );
}
