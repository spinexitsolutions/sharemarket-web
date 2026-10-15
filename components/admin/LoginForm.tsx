"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { EXPO } from "../ui/motion";
import { Icon } from "../ui/Icon";

export function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    if (res.ok) {
      router.replace("/admin");
      router.refresh();
    } else {
      setError((await res.json().catch(() => ({})))?.error ?? "Login failed");
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, filter: "blur(16px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 1.1, ease: EXPO }}
      className="bezel relative w-full max-w-sm"
    >
      <form onSubmit={submit} className="bezel-core p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-up/10 text-up">
          <Icon name="shield" />
        </span>
        <h1 className="mt-6 text-2xl font-medium tracking-tight">Admin panel</h1>
        <p className="mt-1 text-sm text-mute">Sign in to manage your website content.</p>
        <label className="mt-8 block text-xs text-bone/60">Password</label>
        <input type="password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} className="field mt-2" placeholder="••••••••" />
        {error && <p className="mt-3 text-sm text-down">{error}</p>}
        <button disabled={loading} className="mt-6 w-full rounded-full bg-bone py-3 text-sm font-medium text-ink transition-transform duration-500 active:scale-[0.98] disabled:opacity-60">
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </motion.div>
  );
}
