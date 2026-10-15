"use client";

import Link from "next/link";
import { formatPct, formatPrice } from "@/lib/format";
import { useQuotes } from "./QuotesProvider";

export function Ticker() {
  const { quotes, ticks } = useQuotes();
  if (!quotes.length) return null;
  const row = [...quotes, ...quotes];
  return (
    <section aria-label="Live market ticker" className="relative border-y border-white/[0.06] bg-ink-2/60 py-4">
      <div className="mask-x overflow-hidden">
        <div className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]" style={{ ["--marquee-duration" as string]: "60s" }}>
          {row.map((q, i) => {
            const up = q.changePct >= 0;
            const flash = ticks[q.symbol];
            return (
              <Link href={`/stocks/${encodeURIComponent(q.symbol)}`} key={`${q.symbol}-${i}`} className="flex items-center gap-3 whitespace-nowrap text-sm hover:opacity-80">
                <span className="font-medium tracking-tight">{q.symbol}</span>
                <span
                  className={`font-mono tabular-nums transition-colors duration-1000 ${
                    flash === 1 ? "text-up" : flash === -1 ? "text-down" : "text-bone/70"
                  }`}
                >
                  {formatPrice(q.price)}
                </span>
                <span className={`flex items-center gap-1 text-xs ${up ? "text-up" : "text-down"}`}>
                  <span className={`inline-block border-x-[4px] border-x-transparent ${up ? "border-b-[6px] border-b-up" : "border-t-[6px] border-t-down"}`} />
                  {formatPct(q.changePct)}
                </span>
                <span className="ml-6 h-1 w-1 rounded-full bg-white/15" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
