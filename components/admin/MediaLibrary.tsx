"use client";

import { useRef, useState } from "react";
import { Icon } from "../ui/Icon";
import { Button, PageHeader, useToast } from "./shared";

interface File_ { name: string; url: string; size: number; at: string }

export async function uploadImage(file: File) {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(out.error ?? "Upload failed");
  return out.url as string;
}

export function MediaLibrary({ initial }: { initial: File_[] }) {
  const [files, setFiles] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const toast = useToast();

  async function handle(list: FileList | null) {
    if (!list?.length) return;
    setBusy(true);
    for (const f of Array.from(list)) {
      try {
        await uploadImage(f);
      } catch (e) {
        toast.show(`${f.name}: ${(e as Error).message}`, false);
      }
    }
    const res = await fetch("/api/admin/upload");
    setFiles(await res.json());
    setBusy(false);
  }

  return (
    <div>
      <PageHeader title="Media library" description="Upload images for blog covers and pages. Copy the URL into any image field.">
        <Button variant="primary" onClick={() => input.current?.click()} disabled={busy}>
          <Icon name="plus" className="h-4 w-4" /> {busy ? "Uploading…" : "Upload images"}
        </Button>
      </PageHeader>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => handle(e.target.files)} />
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          handle(e.dataTransfer.files);
        }}
        className={`rounded-[2rem] border-2 border-dashed p-10 text-center text-sm transition-colors ${drag ? "border-up bg-up/5 text-up" : "border-white/10 text-mute"}`}
      >
        Drag & drop images here (PNG, JPG, WEBP, GIF · max 4 MB)
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {files.map((f) => (
          <div key={f.name} className="group overflow-hidden rounded-2xl bg-white/[0.03] hairline">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.url} alt="" className="aspect-square w-full object-cover" />
            <div className="flex items-center justify-between gap-2 p-2.5 text-xs">
              <span className="text-mute">{(f.size / 1024).toFixed(0)} KB</span>
              <div className="flex gap-1">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(f.url);
                    toast.show("URL copied");
                  }}
                  className="rounded-lg bg-white/[0.06] px-2 py-1 hover:bg-white/10"
                >
                  Copy URL
                </button>
                <button
                  onClick={async () => {
                    if (!confirm("Delete this image?")) return;
                    await fetch(`/api/admin/upload?name=${f.name}`, { method: "DELETE" });
                    setFiles((x) => x.filter((y) => y.name !== f.name));
                  }}
                  className="rounded-lg px-1.5 py-1 text-mute hover:text-down"
                  aria-label="Delete"
                >
                  <Icon name="trash" className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {!files.length && <p className="mt-10 text-center text-sm text-mute">No images uploaded yet.</p>}
      {toast.node}
    </div>
  );
}
