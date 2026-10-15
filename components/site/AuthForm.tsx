"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "../ui/Icon";
import { EXPO } from "../ui/motion";
import { useUser } from "./UserProvider";

type Mode = "login" | "signup" | "forgot";

async function post(url: string, data: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(out.error ?? "Something went wrong");
  return out;
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const { refresh } = useUser();
  const [step, setStep] = useState<"form" | "otp">("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const next = params.get("next") || "/account";

  async function done() {
    await refresh();
    router.push(next);
    router.refresh();
  }

  async function run(fn: () => Promise<void>) {
    setLoading(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    }
    setLoading(false);
  }

  function toOtp(out: { demoCode?: string; emailed?: boolean }) {
    setDemoCode(out.demoCode ?? null);
    setInfo(out.emailed ? `We sent a 6-digit code to ${email}.` : "Enter the 6-digit code below.");
    setStep("otp");
  }

  const submitForm = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      if (mode === "signup") toOtp(await post("/api/auth/signup", { name, email, password }));
      else if (mode === "login") {
        const out = await post("/api/auth/login", { email, password });
        if (out.needsVerification) toOtp(out);
        else await done();
      } else toOtp(await post("/api/auth/forgot", { email }));
    });
  };

  const submitOtp = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      if (mode === "forgot") await post("/api/auth/reset", { email, code, password });
      else await post("/api/auth/verify", { email, code });
      await done();
    });
  };

  const titles = {
    login: ["Welcome back", "Log in to your portfolio, watchlist and alerts."],
    signup: ["Create your account", "Get ₹10,00,000 in virtual cash to paper-trade instantly."],
    forgot: ["Reset password", "We'll send a one-time code to your email."],
  }[mode];

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, filter: "blur(16px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 1.1, ease: EXPO }}
      className="bezel w-full max-w-md"
    >
      <div className="bezel-core p-7 md:p-9">
        <AnimatePresence mode="wait">
          {step === "form" ? (
            <motion.form key="form" onSubmit={submitForm} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.5, ease: EXPO }}>
              <h1 className="text-3xl font-medium tracking-tight">{titles[0]}</h1>
              <p className="mt-2 text-sm text-mute">{titles[1]}</p>
              <div className="mt-8 space-y-4">
                {mode === "signup" && (
                  <label className="block">
                    <span className="mb-2 block text-xs text-bone/60">Full name</span>
                    <input className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
                  </label>
                )}
                <label className="block">
                  <span className="mb-2 block text-xs text-bone/60">Email</span>
                  <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
                </label>
                {mode !== "forgot" && (
                  <label className="block">
                    <span className="mb-2 flex justify-between text-xs text-bone/60">
                      Password
                      {mode === "login" && (
                        <Link href="/forgot" className="text-up hover:underline">
                          Forgot?
                        </Link>
                      )}
                    </span>
                    <input
                      className="field"
                      type="password"
                      value={password}
                      minLength={8}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete={mode === "signup" ? "new-password" : "current-password"}
                      required
                    />
                  </label>
                )}
              </div>
              {error && <p className="mt-4 text-sm text-down">{error}</p>}
              <button disabled={loading} className="group mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-bone py-3 text-sm font-medium text-ink transition-transform duration-500 active:scale-[0.98] disabled:opacity-60">
                {loading ? "Please wait…" : mode === "login" ? "Log in" : mode === "signup" ? "Create account" : "Send code"}
                <Icon name="arrowRight" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <p className="mt-6 text-center text-sm text-mute">
                {mode === "login" ? (
                  <>New here? <Link className="text-bone hover:text-up" href={`/signup${params.get("next") ? `?next=${encodeURIComponent(next)}` : ""}`}>Create an account</Link></>
                ) : (
                  <>Already have an account? <Link className="text-bone hover:text-up" href={`/login${params.get("next") ? `?next=${encodeURIComponent(next)}` : ""}`}>Log in</Link></>
                )}
              </p>
            </motion.form>
          ) : (
            <motion.form key="otp" onSubmit={submitOtp} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.5, ease: EXPO }}>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-up/10 text-up">
                <Icon name="mail" />
              </span>
              <h1 className="mt-6 text-3xl font-medium tracking-tight">Check your inbox</h1>
              <p className="mt-2 text-sm text-mute">{info}</p>
              {demoCode && (
                <div className="mt-5 rounded-2xl bg-[#ffd27a]/10 p-4 text-sm text-[#ffd27a] hairline">
                  Demo mode (no email service connected). Your code is <b className="font-mono text-base tracking-[0.3em]">{demoCode}</b>
                </div>
              )}
              <input
                className="field mt-6 text-center font-mono text-2xl tracking-[0.5em]"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="••••••"
                autoFocus
                required
              />
              {mode === "forgot" && (
                <label className="mt-4 block">
                  <span className="mb-2 block text-xs text-bone/60">New password</span>
                  <input className="field" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" />
                </label>
              )}
              {error && <p className="mt-4 text-sm text-down">{error}</p>}
              <button disabled={loading || code.length !== 6} className="mt-6 w-full rounded-full bg-bone py-3 text-sm font-medium text-ink transition-transform active:scale-[0.98] disabled:opacity-50">
                {loading ? "Verifying…" : mode === "forgot" ? "Reset password" : "Verify & continue"}
              </button>
              <button
                type="button"
                onClick={() => run(async () => toOtp(await post("/api/auth/resend", { email, purpose: mode === "forgot" ? "reset" : "verify" })))}
                className="mt-4 w-full text-center text-sm text-mute hover:text-bone"
              >
                Resend code
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <section className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden px-4 pb-16 pt-32">
      <div className="grid-fade pointer-events-none absolute inset-0 -z-10" />
      <div className="pointer-events-none absolute left-1/4 top-1/3 -z-10 h-[28rem] w-[28rem] rounded-full bg-up/15 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 -z-10 h-[24rem] w-[24rem] rounded-full bg-glow/20 blur-[130px]" />
      {children}
    </section>
  );
}
