"use client";

import Link from "next/link";
import Script from "next/script";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Plan } from "@/lib/types";
import { Icon } from "../ui/Icon";
import { EXPO } from "../ui/motion";
import { useUser } from "../site/UserProvider";

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (e: string, cb: () => void) => void };
  }
}

interface Order {
  mode: "razorpay" | "demo" | "free";
  orderId?: string;
  keyId?: string;
  amount?: number;
  prefill?: { name: string; email: string };
}

async function post(url: string, data: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(out.error ?? "Something went wrong");
  return out;
}

export function Checkout({ plan, siteName, razorpayLive }: { plan: Plan; siteName: string; razorpayLive: boolean }) {
  const { user, refresh } = useUser();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "demo" | "done">("idle");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  async function success() {
    setState("done");
    await refresh();
    setTimeout(() => router.push("/account"), 2200);
  }

  async function start() {
    setState("busy");
    setError("");
    try {
      const o: Order = await post("/api/checkout/create", { planId: plan.id });
      setOrder(o);
      if (o.mode === "free") return success();
      if (o.mode === "demo") return setState("demo");
      if (!window.Razorpay) throw new Error("Payment library failed to load. Please refresh.");
      const rz = new window.Razorpay({
        key: o.keyId,
        order_id: o.orderId,
        amount: o.amount,
        currency: "INR",
        name: siteName,
        description: `${plan.name} plan — 30 days`,
        prefill: o.prefill,
        theme: { color: "#3ee6a0" },
        handler: async (r: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
          try {
            await post("/api/checkout/verify", { orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature });
            success();
          } catch (e) {
            setError((e as Error).message);
            setState("idle");
          }
        },
        modal: { ondismiss: () => setState("idle") },
      });
      rz.on("payment.failed", () => {
        post("/api/checkout/verify", { orderId: o.orderId, failed: true }).catch(() => {});
        setError("Payment failed. You have not been charged.");
        setState("idle");
      });
      rz.open();
    } catch (e) {
      setError((e as Error).message);
      setState("idle");
    }
  }

  async function demoPay() {
    setState("busy");
    try {
      await post("/api/checkout/verify", { orderId: order!.orderId });
      success();
    } catch (e) {
      setError((e as Error).message);
      setState("idle");
    }
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-2">
      {razorpayLive && <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />}
      <div className="bezel">
        <div className="bezel-core h-full p-8">
          <p className="text-sm text-mute">You&apos;re subscribing to</p>
          <p className="mt-2 text-4xl font-medium tracking-tight">{plan.name}</p>
          <p className="mt-6 text-5xl font-medium tracking-[-0.04em]">
            {plan.price ? `₹${plan.price.toLocaleString("en-IN")}` : "Free"}
            {plan.price > 0 && <span className="text-base text-mute"> /{plan.period}</span>}
          </p>
          <ul className="mt-8 space-y-3 text-sm">
            {plan.features.split("\n").filter(Boolean).map((f) => (
              <li key={f} className="flex gap-3 text-bone/80">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-up/10 text-up"><Icon name="check" className="h-3 w-3" strokeWidth={2} /></span>
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="bezel">
        <div className="bezel-core relative h-full overflow-hidden p-8">
          <AnimatePresence mode="wait">
            {state === "done" ? (
              <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, ease: EXPO }} className="flex h-full flex-col items-center justify-center py-12 text-center">
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 15, delay: 0.1 }} className="flex h-16 w-16 items-center justify-center rounded-full bg-up text-ink">
                  <Icon name="check" className="h-8 w-8" strokeWidth={2.2} />
                </motion.span>
                <p className="mt-6 text-2xl font-medium">You&apos;re on {plan.name}!</p>
                <p className="mt-2 text-sm text-mute">Taking you to your account…</p>
              </motion.div>
            ) : state === "demo" ? (
              <motion.div key="demo" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: EXPO }}>
                <p className="rounded-2xl bg-[#ffd27a]/10 p-4 text-sm text-[#ffd27a] hairline">Demo checkout — no real payment gateway is connected. Add Razorpay keys in Admin → Integrations to accept real payments.</p>
                <div className="mt-6 space-y-3">
                  <input className="field" value="4111 1111 1111 1111" readOnly aria-label="Demo card number" />
                  <div className="grid grid-cols-2 gap-3">
                    <input className="field" value="12 / 30" readOnly aria-label="Demo expiry" />
                    <input className="field" value="123" readOnly aria-label="Demo CVV" />
                  </div>
                </div>
                <button onClick={demoPay} className="mt-6 w-full rounded-full bg-up py-3 text-sm font-semibold text-ink">Pay ₹{plan.price.toLocaleString("en-IN")} (demo)</button>
                <button onClick={() => setState("idle")} className="mt-3 w-full text-sm text-mute hover:text-bone">Cancel</button>
              </motion.div>
            ) : (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <p className="font-medium">Payment</p>
                <p className="mt-1 text-sm text-mute">{razorpayLive ? "Secure checkout by Razorpay — UPI, cards, netbanking and wallets." : "Demo mode — no money will be charged."}</p>
                {!user ? (
                  <div className="mt-8 rounded-2xl bg-white/[0.03] p-6 text-center hairline">
                    <p className="text-sm text-bone/70">Log in or create an account to subscribe.</p>
                    <Link href={`/login?next=/checkout/${plan.id}`} className="mt-4 inline-flex rounded-full bg-bone px-5 py-2 text-sm font-medium text-ink">Log in to continue</Link>
                  </div>
                ) : (
                  <>
                    <dl className="mt-8 space-y-3 text-sm">
                      <div className="flex justify-between"><dt className="text-mute">Account</dt><dd>{user.email}</dd></div>
                      <div className="flex justify-between"><dt className="text-mute">Billing</dt><dd>30 days</dd></div>
                      <div className="flex justify-between border-t border-white/[0.06] pt-3 text-base"><dt>Total</dt><dd className="font-mono">₹{plan.price.toLocaleString("en-IN")}</dd></div>
                    </dl>
                    {error && <p className="mt-4 text-sm text-down">{error}</p>}
                    <button onClick={start} disabled={state === "busy"} className="mt-8 w-full rounded-full bg-bone py-3 text-sm font-semibold text-ink transition-transform active:scale-[0.98] disabled:opacity-60">
                      {state === "busy" ? "Starting checkout…" : plan.price ? `Pay ₹${plan.price.toLocaleString("en-IN")}` : "Activate free plan"}
                    </button>
                    <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-mute"><Icon name="shield" className="h-3.5 w-3.5" /> Payments are verified server-side</p>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
