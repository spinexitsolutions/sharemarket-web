"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { formatInr, formatPct, formatPrice } from "@/lib/format";
import { Icon } from "../ui/Icon";
import { EXPO } from "../ui/motion";
import { useQuotes } from "../site/QuotesProvider";
import { userAction, useUser } from "../site/UserProvider";

function useQuote(symbol: string) {
  return useQuotes().quotes.find((q) => q.symbol === symbol);
}

export function LivePrice({ symbol }: { symbol: string }) {
  const q = useQuote(symbol);
  const { ticks } = useQuotes();
  if (!q) return null;
  const up = q.changePct >= 0;
  const flash = ticks[symbol];
  return (
    <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
      <span className={`font-mono text-5xl font-medium tabular-nums tracking-tight transition-colors duration-700 md:text-6xl ${flash === 1 ? "text-up" : flash === -1 ? "text-down" : ""}`}>
        ₹{formatPrice(q.price)}
      </span>
      <span className={`mb-2 rounded-full px-3 py-1 text-sm ${up ? "bg-up/10 text-up" : "bg-down/10 text-down"}`}>
        {up ? "+" : ""}
        {formatPrice(q.change)} ({formatPct(q.changePct)})
      </span>
      <span className="mb-2.5 flex items-center gap-1.5 text-xs text-mute">
        <span className={`h-1.5 w-1.5 rounded-full ${q.source === "live" ? "animate-pulse-dot bg-up" : "bg-[#ffd27a]"}`} />
        {q.source === "live" ? "Live" : "Simulated"} · today
      </span>
    </div>
  );
}

export function DayStats({ symbol }: { symbol: string }) {
  const q = useQuote(symbol);
  if (!q) return null;
  const pos = q.high > q.low ? ((q.price - q.low) / (q.high - q.low)) * 100 : 50;
  return (
    <div className="mt-8 max-w-md">
      <div className="flex justify-between text-xs text-mute">
        <span>Day low ₹{formatPrice(q.low)}</span>
        <span>Day high ₹{formatPrice(q.high)}</span>
      </div>
      <div className="relative mt-2 h-1.5 rounded-full bg-gradient-to-r from-down/60 via-white/20 to-up/60">
        <motion.div className="absolute inset-0" animate={{ x: `${pos}%` }} transition={{ duration: 0.8, ease: EXPO }}>
          <span className="absolute left-0 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bone shadow-[0_0_12px_rgba(255,255,255,0.6)]" />
        </motion.div>
      </div>
    </div>
  );
}

export function WatchButton({ symbol }: { symbol: string }) {
  const { user, setUser } = useUser();
  const path = usePathname();
  const [busy, setBusy] = useState(false);
  if (!user)
    return (
      <Link href={`/login?next=${encodeURIComponent(path)}`} className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] px-4 py-2 text-sm hairline hover:bg-white/[0.09]">
        <Icon name="star" className="h-4 w-4" /> Watch
      </Link>
    );
  const on = user.watchlist.includes(symbol);
  return (
    <button
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await userAction("/api/me/watchlist", { symbol, action: on ? "remove" : "add" }, setUser).catch(() => {});
        setBusy(false);
      }}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors duration-500 ${on ? "bg-[#ffd27a]/15 text-[#ffd27a]" : "bg-white/[0.05] hairline hover:bg-white/[0.09]"}`}
    >
      <Icon name="star" className={`h-4 w-4 ${on ? "fill-current" : ""}`} /> {on ? "Watching" : "Watch"}
    </button>
  );
}

function LoginPrompt({ text }: { text: string }) {
  const path = usePathname();
  return (
    <div className="rounded-2xl bg-white/[0.03] p-5 text-center hairline">
      <p className="text-sm text-bone/70">{text}</p>
      <Link href={`/login?next=${encodeURIComponent(path)}`} className="mt-4 inline-flex rounded-full bg-bone px-5 py-2 text-sm font-medium text-ink">
        Log in to continue
      </Link>
    </div>
  );
}

export function TradePanel({ symbol, tradable }: { symbol: string; tradable: boolean }) {
  const { user, setUser } = useUser();
  const q = useQuote(symbol);
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const holding = user?.holdings.find((h) => h.symbol === symbol);
  const value = (q?.price ?? 0) * (qty || 0);

  return (
    <div className="bezel">
      <div className="bezel-core p-6">
        <div className="flex items-center justify-between">
          <p className="font-medium">Paper trade</p>
          <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] text-mute">Virtual money</span>
        </div>
        {!tradable ? (
          <p className="mt-4 text-sm text-mute">Indices can&apos;t be traded directly. Pick a stock from the index to trade.</p>
        ) : !user ? (
          <div className="mt-5">
            <LoginPrompt text="Create a free account to paper-trade with ₹10,00,000 of virtual cash." />
          </div>
        ) : (
          <>
            <div className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-white/[0.03] p-1 hairline">
              {(["buy", "sell"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setSide(s)}
                  className={`rounded-full py-2 text-sm font-medium capitalize transition-colors duration-500 ${side === s ? (s === "buy" ? "bg-up text-ink" : "bg-down text-ink") : "text-bone/60"}`}
                >
                  {s}
                </button>
              ))}
            </div>
            <label className="mt-5 block text-xs text-bone/60">Quantity</label>
            <div className="mt-2 flex items-center gap-2">
              <button onClick={() => setQty((n) => Math.max(1, n - 1))} className="h-11 w-11 shrink-0 rounded-xl bg-white/[0.05] text-lg">−</button>
              <input type="number" min={1} className="field text-center" value={qty} onChange={(e) => setQty(Math.max(0, Math.floor(Number(e.target.value))))} />
              <button onClick={() => setQty((n) => n + 1)} className="h-11 w-11 shrink-0 rounded-xl bg-white/[0.05] text-lg">+</button>
            </div>
            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-mute">Market price</dt><dd className="font-mono">₹{formatPrice(q?.price ?? 0)}</dd></div>
              <div className="flex justify-between"><dt className="text-mute">Order value</dt><dd className="font-mono">₹{formatPrice(value)}</dd></div>
              <div className="flex justify-between"><dt className="text-mute">{side === "buy" ? "Available cash" : "You hold"}</dt><dd className="font-mono">{side === "buy" ? `₹${formatPrice(user.cash)}` : `${holding?.qty ?? 0} shares`}</dd></div>
            </dl>
            <button
              disabled={busy || qty < 1}
              onClick={async () => {
                setBusy(true);
                setMsg(null);
                try {
                  await userAction("/api/me/trade", { symbol, side, qty }, setUser);
                  setMsg({ ok: true, text: `${side === "buy" ? "Bought" : "Sold"} ${qty} ${symbol} ✓` });
                } catch (e) {
                  setMsg({ ok: false, text: (e as Error).message });
                }
                setBusy(false);
              }}
              className={`mt-6 w-full rounded-full py-3 text-sm font-semibold text-ink transition-transform active:scale-[0.98] disabled:opacity-50 ${side === "buy" ? "bg-up" : "bg-down"}`}
            >
              {busy ? "Placing order…" : `${side === "buy" ? "Buy" : "Sell"} ${qty || ""} ${symbol}`}
            </button>
            <AnimatePresence>
              {msg && (
                <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`mt-3 text-center text-sm ${msg.ok ? "text-up" : "text-down"}`}>
                  {msg.text}
                </motion.p>
              )}
            </AnimatePresence>
            {holding && (
              <p className="mt-4 border-t border-white/[0.06] pt-4 text-xs text-mute">
                Position: {holding.qty} @ ₹{formatPrice(holding.avgPrice)} · P&L{" "}
                <span className={(q?.price ?? 0) >= holding.avgPrice ? "text-up" : "text-down"}>{formatInr(((q?.price ?? 0) - holding.avgPrice) * holding.qty, true)}</span>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function AlertPanel({ symbol }: { symbol: string }) {
  const { user, setUser } = useUser();
  const q = useQuote(symbol);
  const [condition, setCondition] = useState<"above" | "below">("above");
  const [price, setPrice] = useState("");
  const [err, setErr] = useState("");
  const alerts = user?.alerts.filter((a) => a.symbol === symbol) ?? [];

  return (
    <div className="bezel">
      <div className="bezel-core p-6">
        <p className="flex items-center gap-2 font-medium">
          <Icon name="bell" className="h-4 w-4 text-up" /> Price alert
        </p>
        {!user ? (
          <div className="mt-5">
            <LoginPrompt text="Log in to get notified when the price crosses your level." />
          </div>
        ) : (
          <>
            <form
              className="mt-4 flex gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                setErr("");
                try {
                  await userAction("/api/me/alerts", { symbol, condition, price: Number(price) }, setUser);
                  setPrice("");
                } catch (e2) {
                  setErr((e2 as Error).message);
                }
              }}
            >
              <select className="field !w-28" value={condition} onChange={(e) => setCondition(e.target.value as "above" | "below")}>
                <option value="above">Above</option>
                <option value="below">Below</option>
              </select>
              <input className="field" type="number" step="0.05" placeholder={q ? formatPrice(q.price) : "Price"} value={price} onChange={(e) => setPrice(e.target.value)} required />
              <button className="rounded-xl bg-bone px-4 text-sm font-medium text-ink">Set</button>
            </form>
            {err && <p className="mt-2 text-xs text-down">{err}</p>}
            <ul className="mt-4 space-y-2">
              {alerts.map((a) => (
                <li key={a.id} className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3 py-2 text-sm">
                  <span>
                    {a.condition === "above" ? "↑" : "↓"} ₹{formatPrice(a.price)}{" "}
                    {a.triggeredAt && <span className="ml-1 rounded-full bg-up/10 px-2 py-0.5 text-[10px] text-up">Triggered</span>}
                  </span>
                  <button onClick={() => userAction(`/api/me/alerts?id=${a.id}`, null, setUser, "DELETE").catch(() => {})} className="text-mute hover:text-down" aria-label="Delete alert">
                    <Icon name="x" className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
