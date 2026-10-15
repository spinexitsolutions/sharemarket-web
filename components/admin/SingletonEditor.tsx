"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SingletonSchema } from "@/lib/schema";
import { Button, FieldInput, PageHeader, saveKey, useToast, useUnsavedWarning } from "./shared";

export function SingletonEditor({ contentKey, schema, initial }: { contentKey: string; schema: SingletonSchema; initial: Record<string, unknown> }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const dirty = JSON.stringify(value) !== JSON.stringify(saved);
  useUnsavedWarning(dirty);

  async function save() {
    setSaving(true);
    try {
      const next = await saveKey(contentKey, value);
      setValue(next);
      setSaved(next);
      toast.show("Saved — live on the website");
      router.refresh();
    } catch (e) {
      toast.show((e as Error).message, false);
    }
    setSaving(false);
  }

  return (
    <div className="max-w-4xl">
      <PageHeader title={schema.label} description={schema.description}>
        <Button onClick={() => setValue(saved)} disabled={!dirty}>
          Discard
        </Button>
        <Button variant="primary" onClick={save} disabled={!dirty || saving}>
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </PageHeader>
      <div className="bezel">
        <div className="bezel-core grid gap-5 p-6 md:grid-cols-2 md:p-8">
          {schema.fields.map((f) => (
            <FieldInput key={f.name} field={f} value={value[f.name]} onChange={(v) => setValue((s) => ({ ...s, [f.name]: v }))} />
          ))}
        </div>
      </div>
      {toast.node}
    </div>
  );
}
