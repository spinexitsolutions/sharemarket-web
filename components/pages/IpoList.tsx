"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { formatDate } from "@/lib/format";
import type { Ipo } from "@/lib/types";
import { EXPO } from "../ui/motion";

const STATUS: Record<Ipo["status"], string> = {
  open: "bg-up/15 text-up",
  upcoming: "bg-glow/20 text-[#b9a6ff]",
  closed: "bg-[#ffd27a]/15 text-[#ffd27a]",
  listed: "bg-white/[0.07] text-bone/70",
};
const TABS = ["all", "open", "upcoming", "closed", "listed"] as const;

export function IpoCard({ ipo, i = 0 }: { ipo: Ipo; i?: number }) {
  const upper = Number(ipo.priceBand.replace(/,/g, "").match(/(\d+(?:\.\d+)?)\D*$/)?.[1] ?? 0);
  const minInvest = upper * ipo.lotSize;
  const gmpPct = upper ? (ipo.gmp / upper) * 100 : 0;
  return (
    <motion.article
      initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true }}
      transition={{ duration: 0.9, delay: (i % 3) * 0.08, ease: EXPO }}
      className="bezel"
    >
      <div className="bezel-core flex h-full flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-medium tracking-tight">{ipo.name}</h3>
            <p className="text-xs text-mute">{ipo.symbol} · {ipo.issueSize}</p>
          </div>
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] ${STATUS[ipo.status]}`}>{ipo.status}</span>
        </div>
        <p className="mt-4 line-clamp-3 text-sm text-bone/60">{ipo.about}</p>
        <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
          <div><dt className="text-xs text-mute">Price band</dt><dd className="mt-0.5 font-mono">{ipo.priceBand}</dd></div>
          <div><dt className="text-xs text-mute">Lot size</dt><dd className="mt-0.5 font-mono">{ipo.lotSize} shares</dd></div>
          <div><dt className="text-xs text-mute">Open – close</dt><dd className="mt-0.5">{ipo.openDate ? `${formatDate(ipo.openDate)} – ${formatDate(ipo.closeDate)}` : "TBA"}</dd></div>
          <div><dt className="text-xs text-mute">Listing</dt><dd className="mt-0.5">{ipo.listingDate ? formatDate(ipo.listingDate) : "TBA"}</dd></div>
          <div><dt className="text-xs text-mute">Min. investment</dt><dd className="mt-0.5 font-mono">₹{minInvest.toLocaleString("en-IN")}</dd></div>
          <div><dt className="text-xs text-mute">Subscription</dt><dd className="mt-0.5 font-mono">{ipo.subscription || "—"}</dd></div>
        </dl>
        {ipo.gmp > 0 && ipo.status !== "listed" && (
          <div className="mt-auto pt-6">
            <div className="flex items-center justify-between rounded-2xl bg-up/[0.07] px-4 py-3 text-sm">
              <span className="text-bone/70">Grey market premium</span>
              <span className="font-mono text-up">+₹{ipo.gmp} ({gmpPct.toFixed(1)}%)</span>
            </div>
          </div>
        )}
      </div>
    </motion.article>
  );
}

export function IpoList({ ipos }: { ipos: Ipo[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("all");
  const list = ipos.filter((i) => tab === "all" || i.status === tab);
  return (
    <div className="mx-auto max-w-7xl">
      <div className="inline-flex gap-1 overflow-x-auto rounded-full bg-white/[0.03] p-1 hairline">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className="relative shrink-0 rounded-full px-4 py-2 text-[13px] capitalize text-bone/60">
            {tab === t && <motion.span layoutId="ipo-tab" className="absolute inset-0 rounded-full bg-white/10" transition={{ duration: 0.6, ease: EXPO }} />}
            <span className={`relative ${tab === t ? "text-bone" : ""}`}>{t} {t !== "all" && `(${ipos.filter((i) => i.status === t).length})`}</span>
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {list.map((ipo, i) => <IpoCard key={ipo.id} ipo={ipo} i={i} />)}
      </div>
      {!list.length && <p className="py-16 text-center text-sm text-mute">No IPOs in this category right now.</p>}
      <p className="mt-10 text-xs text-mute">GMP is unofficial and indicative only. Always read the RHP before applying.</p>
    </div>
  );
}
