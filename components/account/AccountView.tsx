"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { formatInr, formatPct, formatPrice } from "@/lib/format";
import { Icon } from "../ui/Icon";
import { Sparkline } from "../ui/Sparkline";
import { EXPO } from "../ui/motion";
import { useQuotes } from "../site/QuotesProvider";
import { userAction, useUser } from "../site/UserProvider";

const TABS = ["overview", "holdings", "watchlist", "orders", "alerts", "notifications", "settings"] as const;
type Tab = (typeof TABS)[number];

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bezel ${className}`}>
      <div className="bezel-core h-full p-6">{children}</div>
    </div>
  );
}

function Empty({ text, cta }: { text: string; cta?: [string, string] }) {
  return (
    <div className="py-14 text-center text-sm text-mute">
      {text}
      {cta && (
        <div className="mt-4">
          <Link href={cta[1]} className="rounded-full bg-white/[0.06] px-4 py-2 text-bone hover:bg-white/10">{cta[0]}</Link>
        </div>
      )}
    </div>
  );
}

export function AccountView() {
  const { user, setUser } = useUser();
  const { quotes } = useQuotes();
  const router = useRouter();
  const params = useSearchParams();
  const [tab, setTab] = useState<Tab>((TABS as readonly string[]).includes(params.get("tab") ?? "") ? (params.get("tab") as Tab) : "overview");

  useEffect(() => {
    if (tab === "notifications" && user?.notifications.some((n) => !n.read)) {
      userAction("/api/me/notifications", {}, setUser).catch(() => {});
    }
  }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps

  const priceOf = useMemo(() => new Map(quotes.map((q) => [q.symbol, q])), [quotes]);
  if (!user) return null;

  const rows = user.holdings.map((h) => {
    const q = priceOf.get(h.symbol);
    const ltp = q?.price ?? h.avgPrice;
    const value = ltp * h.qty;
    const invested = h.avgPrice * h.qty;
    const dayPnl = (q?.change ?? 0) * h.qty;
    return { ...h, ltp, value, invested, pnl: value - invested, pnlPct: invested ? ((value - invested) / invested) * 100 : 0, dayPnl, q };
  });
  const invested = rows.reduce((s, r) => s + r.invested, 0);
  const current = rows.reduce((s, r) => s + r.value, 0);
  const dayPnl = rows.reduce((s, r) => s + r.dayPnl, 0);
  const net = user.cash + current;
  const totalPnl = net - 1_000_000;
  const unread = user.notifications.filter((n) => !n.read).length;

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <section className="px-4 pb-28 pt-32 md:px-8 md:pt-40">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-sm text-mute">Namaste,</p>
            <h1 className="mt-1 text-4xl font-medium tracking-tight md:text-5xl">
              {user.name.split(" ")[0]} <span className="font-serif italic text-accent">portfolio</span>
            </h1>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-mute">
              {user.email}
              <span className={`rounded-full px-2.5 py-0.5 text-xs ${user.planActive ? "bg-up/10 text-up" : "bg-white/[0.06]"}`}>
                {user.planActive ? `${user.plan!.name} · till ${new Date(user.plan!.expiresAt).toLocaleDateString("en-IN")}` : "Free plan"}
              </span>
              {!user.planActive && <Link href="/#plans" className="text-up hover:underline">Upgrade</Link>}
            </p>
          </div>
          <button onClick={logout} className="inline-flex items-center gap-2 self-start rounded-full bg-white/[0.05] px-4 py-2 text-sm text-bone/70 hairline hover:text-down md:self-auto">
            <Icon name="logout" className="h-4 w-4" /> Log out
          </button>
        </div>

        <div className="mt-10 flex gap-1 overflow-x-auto rounded-full bg-white/[0.03] p-1 hairline md:inline-flex">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} className="relative shrink-0 rounded-full px-4 py-2 text-[13px] capitalize text-bone/60">
              {tab === t && <motion.span layoutId="acct-tab" className="absolute inset-0 rounded-full bg-white/10" transition={{ duration: 0.6, ease: EXPO }} />}
              <span className={`relative ${tab === t ? "text-bone" : ""}`}>
                {t}
                {t === "notifications" && unread > 0 && <span className="ml-1.5 rounded-full bg-up px-1.5 text-[10px] font-semibold text-ink">{unread}</span>}
              </span>
            </button>
          ))}
        </div>

        <motion.div key={tab} initial={{ opacity: 0, y: 16, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.7, ease: EXPO }} className="mt-8">
          {tab === "overview" && (
            <div className="grid gap-4 md:grid-cols-4">
              {[
                ["Net worth", `₹${formatPrice(net)}`, `${formatInr(totalPnl, true)} all time`, totalPnl >= 0],
                ["Invested", `₹${formatPrice(invested)}`, `${rows.length} holdings`, true],
                ["Today's P&L", formatInr(dayPnl, true), "on current holdings", dayPnl >= 0],
                ["Virtual cash", `₹${formatPrice(user.cash)}`, "available to trade", true],
              ].map(([k, v, s, up]) => (
                <Card key={k as string}>
                  <p className="text-xs uppercase tracking-[0.15em] text-mute">{k}</p>
                  <p className="mt-4 font-mono text-2xl tracking-tight">{v}</p>
                  <p className={`mt-1 text-xs ${up ? "text-up" : "text-down"}`}>{s}</p>
                </Card>
              ))}
              <Card className="md:col-span-2">
                <p className="text-xs uppercase tracking-[0.15em] text-mute">Allocation</p>
                {rows.length ? (
                  <div className="mt-5 space-y-3">
                    {[...rows].sort((a, b) => b.value - a.value).map((r) => (
                      <div key={r.symbol}>
                        <div className="flex justify-between text-sm"><span>{r.symbol}</span><span className="text-mute">{((r.value / (current || 1)) * 100).toFixed(1)}%</span></div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                          <motion.div className="h-full w-full origin-left rounded-full bg-gradient-to-r from-up to-glow" initial={{ scaleX: 0 }} animate={{ scaleX: r.value / (current || 1) }} transition={{ duration: 1, ease: EXPO }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty text="No holdings yet." cta={["Explore markets", "/markets"]} />
                )}
              </Card>
              <Card className="md:col-span-2">
                <p className="text-xs uppercase tracking-[0.15em] text-mute">Watchlist</p>
                <ul className="mt-4 divide-y divide-white/[0.05]">
                  {user.watchlist.slice(0, 5).map((s) => {
                    const q = priceOf.get(s);
                    return q ? (
                      <li key={s}>
                        <Link href={`/stocks/${encodeURIComponent(s)}`} className="flex items-center justify-between py-2.5 text-sm hover:opacity-80">
                          <span className="w-28 truncate">{s}</span>
                          <Sparkline data={q.spark} up={q.changePct >= 0} className="h-7 w-20" fill={false} />
                          <span className="font-mono">₹{formatPrice(q.price)}</span>
                          <span className={`w-16 text-right ${q.changePct >= 0 ? "text-up" : "text-down"}`}>{formatPct(q.changePct)}</span>
                        </Link>
                      </li>
                    ) : null;
                  })}
                </ul>
                {!user.watchlist.length && <Empty text="Your watchlist is empty." />}
              </Card>
            </div>
          )}

          {tab === "holdings" && (
            <Card>
              {rows.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[40rem] text-sm">
                    <thead className="text-left text-[11px] uppercase tracking-[0.15em] text-mute">
                      <tr><th className="pb-3 font-normal">Symbol</th><th className="pb-3 text-right font-normal">Qty</th><th className="pb-3 text-right font-normal">Avg</th><th className="pb-3 text-right font-normal">LTP</th><th className="pb-3 text-right font-normal">Value</th><th className="pb-3 text-right font-normal">P&L</th></tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {rows.map((r) => (
                        <tr key={r.symbol}>
                          <td className="py-3"><Link href={`/stocks/${encodeURIComponent(r.symbol)}`} className="font-medium hover:text-up">{r.symbol}</Link></td>
                          <td className="py-3 text-right font-mono">{r.qty}</td>
                          <td className="py-3 text-right font-mono">{formatPrice(r.avgPrice)}</td>
                          <td className="py-3 text-right font-mono">{formatPrice(r.ltp)}</td>
                          <td className="py-3 text-right font-mono">{formatPrice(r.value)}</td>
                          <td className={`py-3 text-right font-mono ${r.pnl >= 0 ? "text-up" : "text-down"}`}>{formatInr(r.pnl, true)} <span className="text-xs">({formatPct(r.pnlPct)})</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Empty text="You don't own any stocks yet. Open a stock page and place a paper trade." cta={["Browse stocks", "/markets"]} />
              )}
            </Card>
          )}

          {tab === "watchlist" && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {user.watchlist.map((s) => {
                const q = priceOf.get(s);
                if (!q) return null;
                return (
                  <Card key={s}>
                    <div className="flex items-start justify-between">
                      <Link href={`/stocks/${encodeURIComponent(s)}`} className="hover:text-up">
                        <p className="font-medium">{s}</p>
                        <p className="text-xs text-mute">{q.name}</p>
                      </Link>
                      <button onClick={() => userAction("/api/me/watchlist", { symbol: s, action: "remove" }, setUser).catch(() => {})} className="text-mute hover:text-down" aria-label="Remove">
                        <Icon name="x" className="h-4 w-4" />
                      </button>
                    </div>
                    <Sparkline data={q.spark} up={q.changePct >= 0} className="mt-4 h-14 w-full" />
                    <div className="mt-3 flex justify-between">
                      <span className="font-mono">₹{formatPrice(q.price)}</span>
                      <span className={q.changePct >= 0 ? "text-up" : "text-down"}>{formatPct(q.changePct)}</span>
                    </div>
                  </Card>
                );
              })}
              {!user.watchlist.length && <Empty text="Tap “Watch” on any stock page to add it here." cta={["Browse stocks", "/markets"]} />}
            </div>
          )}

          {tab === "orders" && (
            <Card>
              {user.orders.length ? (
                <ul className="divide-y divide-white/[0.05] text-sm">
                  {user.orders.map((o) => (
                    <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <span className="flex items-center gap-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium uppercase ${o.side === "buy" ? "bg-up/10 text-up" : "bg-down/10 text-down"}`}>{o.side}</span>
                        {o.qty} × {o.symbol}
                      </span>
                      <span className="font-mono">₹{formatPrice(o.price)}</span>
                      <span className="text-xs text-mute">{new Date(o.at).toLocaleString("en-IN")}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty text="No orders yet." />
              )}
            </Card>
          )}

          {tab === "alerts" && (
            <Card>
              {user.alerts.length ? (
                <ul className="divide-y divide-white/[0.05] text-sm">
                  {user.alerts.map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                      <Link href={`/stocks/${encodeURIComponent(a.symbol)}`} className="font-medium hover:text-up">{a.symbol}</Link>
                      <span className="text-bone/70">{a.condition} ₹{formatPrice(a.price)}</span>
                      <span className="text-xs text-mute">Now ₹{formatPrice(priceOf.get(a.symbol)?.price ?? 0)}</span>
                      {a.triggeredAt ? <span className="rounded-full bg-up/10 px-2.5 py-0.5 text-xs text-up">Triggered</span> : <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-xs">Active</span>}
                      <button onClick={() => userAction(`/api/me/alerts?id=${a.id}`, null, setUser, "DELETE").catch(() => {})} className="text-mute hover:text-down" aria-label="Delete">
                        <Icon name="trash" className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty text="No alerts. Set one from any stock page." cta={["Browse stocks", "/markets"]} />
              )}
            </Card>
          )}

          {tab === "notifications" && (
            <Card>
              <ul className="divide-y divide-white/[0.05]">
                {user.notifications.map((n) => (
                  <li key={n.id} className="flex gap-4 py-4">
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-white/15" : "bg-up"}`} />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{n.title}</p>
                      <p className="mt-0.5 text-sm text-bone/60">{n.body}</p>
                    </div>
                    <span className="shrink-0 text-xs text-mute">{new Date(n.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
                  </li>
                ))}
              </ul>
              {!user.notifications.length && <Empty text="You're all caught up." />}
            </Card>
          )}

          {tab === "settings" && <SettingsTab />}
        </motion.div>
      </div>
    </section>
  );
}

function SettingsTab() {
  const { user, setUser } = useUser();
  const [name, setName] = useState(user?.name ?? "");
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function run(data: unknown, ok: string) {
    setMsg(null);
    try {
      await userAction("/api/me/profile", data, setUser);
      setMsg({ ok: true, text: ok });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <p className="font-medium">Profile</p>
        <label className="mt-5 block text-xs text-bone/60">Name</label>
        <input className="field mt-2" value={name} onChange={(e) => setName(e.target.value)} />
        <button onClick={() => run({ name }, "Profile saved.")} className="mt-4 rounded-full bg-bone px-5 py-2 text-sm font-medium text-ink">Save</button>
      </Card>
      <Card>
        <p className="font-medium">Change password</p>
        <input className="field mt-5" type="password" placeholder="Current password" value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" />
        <input className="field mt-3" type="password" placeholder="New password (8+ characters)" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" />
        <button onClick={() => run({ currentPassword: cur, newPassword: next }, "Password updated.").then(() => { setCur(""); setNext(""); })} className="mt-4 rounded-full bg-bone px-5 py-2 text-sm font-medium text-ink">Update password</button>
      </Card>
      <Card className="md:col-span-2">
        <p className="font-medium text-down">Reset paper portfolio</p>
        <p className="mt-1 text-sm text-mute">Clears holdings and orders and restores ₹10,00,000 of virtual cash.</p>
        <button onClick={() => confirm("Reset your paper portfolio?") && run({ resetPortfolio: true }, "Portfolio reset.")} className="mt-4 rounded-full bg-down/10 px-5 py-2 text-sm text-down hover:bg-down/20">Reset portfolio</button>
      </Card>
      {msg && <p className={`text-sm ${msg.ok ? "text-up" : "text-down"}`}>{msg.text}</p>}
    </div>
  );
}
