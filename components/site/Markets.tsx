"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { formatPct, formatPrice } from "@/lib/format";
import { Sparkline } from "../ui/Sparkline";
import { EXPO } from "../ui/motion";
import { useQuotes } from "./QuotesProvider";
import { SectionHeading } from "./SectionHeading";

const TABS = ["All", "Gainers", "Losers", "Indices"] as const;

export function MarketsBoard({ heading = true, limit }: { heading?: boolean; limit?: number }) {
  const { quotes, ticks } = useQuotes();
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    let r = [...quotes];
    if (tab === "Gainers") r = r.filter((q) => q.kind === "stock").sort((a, b) => b.changePct - a.changePct);
    if (tab === "Losers") r = r.filter((q) => q.kind === "stock").sort((a, b) => a.changePct - b.changePct);
    if (tab === "Indices") r = r.filter((q) => q.kind === "index");
    if (query) {
      const s = query.toLowerCase();
      r = r.filter((q) => q.symbol.toLowerCase().includes(s) || q.name.toLowerCase().includes(s) || q.sector.toLowerCase().includes(s));
    }
    return limit ? r.slice(0, limit) : r;
  }, [quotes, tab, query, limit]);

  const breadth = quotes.filter((q) => q.kind === "stock");
  const advancing = breadth.filter((q) => q.changePct >= 0).length;

  return (
    <div className="mx-auto max-w-7xl">
      {heading && (
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <SectionHeading eyebrow="Live board" title="The market," accent="in real time." description="Prices stream every few seconds. Tap a tab to slice the market your way." />
          <div className="w-full max-w-xs shrink-0">
            <p className="text-[11px] uppercase tracking-[0.2em] text-mute">Market breadth</p>
            <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-down/70">
              <motion.div
                className="h-full w-full origin-left bg-up"
                animate={{ scaleX: breadth.length ? advancing / breadth.length : 0.5 }}
                transition={{ duration: 1, ease: EXPO }}
              />
            </div>
            <div className="mt-2 flex justify-between text-xs">
              <span className="text-up">{advancing} advancing</span>
              <span className="text-down">{breadth.length - advancing} declining</span>
            </div>
          </div>
        </div>
      )}

      <div className={`bezel ${heading ? "mt-14 md:mt-20" : ""}`}>
        <div className="bezel-core overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-white/[0.06] p-3 sm:flex-row sm:items-center sm:justify-between md:p-4">
            <div className="flex gap-1 overflow-x-auto rounded-full bg-white/[0.03] p-1 hairline">
              {TABS.map((t) => (
                <button key={t} onClick={() => setTab(t)} className="relative shrink-0 rounded-full px-4 py-2 text-[13px] text-bone/60">
                  {tab === t && <motion.span layoutId={`tab-${heading}`} className="absolute inset-0 rounded-full bg-white/10" transition={{ duration: 0.6, ease: EXPO }} />}
                  <span className={`relative ${tab === t ? "text-bone" : ""}`}>{t}</span>
                </button>
              ))}
            </div>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search symbol, company or sector"
              className="field !rounded-full sm:max-w-xs"
            />
          </div>

          <div className="hidden grid-cols-12 px-6 py-3 text-[11px] uppercase tracking-[0.18em] text-mute md:grid">
            <span className="col-span-4">Instrument</span>
            <span className="col-span-2 text-right">Price</span>
            <span className="col-span-2 text-right">Change</span>
            <span className="col-span-2 text-right">Day range</span>
            <span className="col-span-2 text-right">Trend</span>
          </div>

          <ul className="divide-y divide-white/[0.05]">
            <AnimatePresence initial={false} mode="popLayout">
              {rows.map((q) => {
                const up = q.changePct >= 0;
                const flash = ticks[q.symbol];
                return (
                  <motion.li
                    layout
                    key={q.symbol}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.6, ease: EXPO }}
                  >
                    <Link href={`/stocks/${encodeURIComponent(q.symbol)}`} className="grid grid-cols-12 items-center gap-2 px-4 py-4 transition-colors duration-500 hover:bg-white/[0.03] md:px-6">
                    <div className="col-span-7 flex items-center gap-3 md:col-span-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] font-mono text-[11px] text-bone/70 hairline">
                        {q.symbol.slice(0, 2)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{q.symbol}</p>
                        <p className="truncate text-xs text-mute">
                          {q.name} · {q.exchange}
                        </p>
                      </div>
                    </div>
                    <div className="col-span-5 text-right md:col-span-2">
                      <span
                              className={`inline-block rounded-md px-1.5 font-mono text-sm tabular-nums transition-colors duration-1000 ${
                          flash === 1 ? "bg-up/15 text-up" : flash === -1 ? "bg-down/15 text-down" : ""
                        }`}
                      >
                        ₹{formatPrice(q.price)}
                      </span>
                      <p className={`text-xs md:hidden ${up ? "text-up" : "text-down"}`}>{formatPct(q.changePct)}</p>
                    </div>
                    <div className={`col-span-2 hidden text-right text-sm md:block ${up ? "text-up" : "text-down"}`}>
                      <span className={`rounded-full px-2.5 py-1 ${up ? "bg-up/10" : "bg-down/10"}`}>{formatPct(q.changePct)}</span>
                    </div>
                    <div className="col-span-2 hidden text-right font-mono text-xs text-mute md:block">
                      {formatPrice(q.low)} – {formatPrice(q.high)}
                    </div>
                    <div className="col-span-2 hidden justify-end md:flex">
                      <Sparkline data={q.spark} up={up} />
                    </div>
                    </Link>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          {!rows.length && <p className="p-10 text-center text-sm text-mute">No instruments match “{query}”.</p>}
        </div>
      </div>
    </div>
  );
}

export function Markets() {
  return (
    <section id="markets" className="scroll-mt-24 px-4 py-28 md:px-8 md:py-40">
      <MarketsBoard limit={8} />
    </section>
  );
}
