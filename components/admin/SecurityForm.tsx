"use client";

import { useState } from "react";
import { Button, PageHeader } from "./shared";

export function SecurityForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (next !== confirmPw) return setMsg({ ok: false, text: "New passwords don't match." });
    const res = await fetch("/api/admin/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ current, next }) });
    const out = await res.json();
    setMsg(res.ok ? { ok: true, text: "Password changed. Other admin sessions have been signed out." } : { ok: false, text: out.error });
    if (res.ok) {
      setCurrent("");
      setNext("");
      setConfirmPw("");
    }
  }

  return (
    <div className="max-w-xl">
      <PageHeader title="Security" description="Change the admin panel password. Login attempts are rate-limited to 8 per 15 minutes per IP." />
      <form onSubmit={submit} className="bezel">
        <div className="bezel-core space-y-4 p-8">
          <input className="field" type="password" placeholder="Current password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" required />
          <input className="field" type="password" placeholder="New password (min 8 characters)" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" minLength={8} required />
          <input className="field" type="password" placeholder="Confirm new password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} autoComplete="new-password" required />
          {msg && <p className={`text-sm ${msg.ok ? "text-up" : "text-down"}`}>{msg.text}</p>}
          <Button type="submit" variant="primary">Change password</Button>
        </div>
      </form>
    </div>
  );
}
