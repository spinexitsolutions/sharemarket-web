"use client";

import { useState } from "react";

export function ContactForm() {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setState("busy");
        const f = new FormData(e.currentTarget);
        const res = await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "contact", name: f.get("name"), email: f.get("email"), message: f.get("message") }),
        });
        if (res.ok) setState("done");
        else {
          setError((await res.json().catch(() => ({}))).error ?? "Something went wrong.");
          setState("error");
        }
      }}
      className="space-y-4"
    >
      {state === "done" ? (
        <div className="py-16 text-center">
          <p className="font-serif text-4xl italic text-accent">Thank you.</p>
          <p className="mt-3 text-bone/60">We&apos;ll get back to you within one business day.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <input name="name" className="field" placeholder="Your name" required maxLength={120} />
            <input name="email" type="email" className="field" placeholder="Email address" required />
          </div>
          <textarea name="message" className="field" rows={6} placeholder="How can we help?" required maxLength={2000} />
          {state === "error" && <p className="text-sm text-down">{error}</p>}
          <button disabled={state === "busy"} className="rounded-full bg-bone px-6 py-3 text-sm font-medium text-ink transition-transform active:scale-[0.98] disabled:opacity-60">
            {state === "busy" ? "Sending…" : "Send message"}
          </button>
        </>
      )}
    </form>
  );
}
