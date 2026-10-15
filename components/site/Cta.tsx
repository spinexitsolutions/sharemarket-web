"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { Cta as CtaData } from "@/lib/types";
import { BlurText } from "../ui/BlurText";
import { Icon } from "../ui/Icon";
import { Reveal } from "../ui/Reveal";
import { EXPO } from "../ui/motion";

export function Cta({ data }: { data: CtaData }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, type: "newsletter" }) });
    if (res.ok) {
      setState("done");
      setEmail("");
    } else {
      setError((await res.json().catch(() => ({})))?.error ?? "Something went wrong.");
      setState("error");
    }
  }

  return (
    <section id="cta" className="scroll-mt-24 px-4 py-24 md:px-8 md:py-32">
      <div className="bezel mx-auto max-w-7xl">
        <div className="bezel-core relative overflow-hidden px-6 py-20 text-center md:px-16 md:py-28">
          <div className="grid-fade pointer-events-none absolute inset-0" />
          <motion.div
            className="pointer-events-none absolute left-1/2 top-full h-[40rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-up/30 via-glow/25 to-up/30 blur-[120px]"
            animate={{ rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          />
          <div className="relative">
            <Reveal y={20}>
              <span className="eyebrow">{data.eyebrow}</span>
            </Reveal>
            <h2 className="mx-auto mt-8 max-w-4xl text-[clamp(2.2rem,5.2vw,4.8rem)] font-medium leading-[1] tracking-[-0.04em]">
              <BlurText text={data.title} wordClassName="text-shine" stagger={0.04} />
            </h2>
            <Reveal delay={0.25} y={20}>
              <p className="mx-auto mt-6 max-w-xl text-bone/60 md:text-lg">{data.subtitle}</p>
            </Reveal>
            <Reveal delay={0.35} y={20}>
              <form onSubmit={submit} className="mx-auto mt-10 flex max-w-md items-center gap-2 rounded-full bg-white/[0.04] p-1.5 hairline backdrop-blur">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  aria-label="Email address"
                  className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none placeholder:text-bone/35"
                />
                <button
                  disabled={state === "loading"}
                  className="group flex items-center gap-2 rounded-full bg-bone py-1.5 pl-5 pr-1.5 text-sm font-medium text-ink transition-transform duration-500 active:scale-[0.97] disabled:opacity-60"
                >
                  {state === "loading" ? "Joining…" : data.buttonLabel}
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-bone transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-[1px]">
                    <Icon name="arrow" className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </span>
                </button>
              </form>
            </Reveal>
            <AnimatePresence mode="wait">
              {(state === "done" || state === "error") && (
                <motion.p
                  key={state}
                  initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: EXPO }}
                  className={`mt-4 text-sm ${state === "done" ? "text-up" : "text-down"}`}
                >
                  {state === "done" ? "You're in. See you on Sunday." : error}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
