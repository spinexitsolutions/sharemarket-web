"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { Quote } from "@/lib/types";

interface QuotesState {
  quotes: Quote[];
  /** symbol -> +1 / -1 for the most recent tick direction (used for flash effects) */
  ticks: Record<string, number>;
}

const Ctx = createContext<QuotesState>({ quotes: [], ticks: {} });

export function QuotesProvider({ initial, children, interval = 2500 }: { initial: Quote[]; children: React.ReactNode; interval?: number }) {
  const [state, setState] = useState<QuotesState>({ quotes: initial, ticks: {} });
  const prev = useRef(new Map(initial.map((q) => [q.symbol, q.price])));

  useEffect(() => {
    let alive = true;
    let flashTimer: ReturnType<typeof setTimeout> | undefined;
    const tick = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/market", { cache: "no-store" });
        const { quotes } = (await res.json()) as { quotes: Quote[] };
        if (!alive) return;
        const ticks: Record<string, number> = {};
        for (const q of quotes) {
          const p = prev.current.get(q.symbol);
          if (p !== undefined && p !== q.price) ticks[q.symbol] = q.price > p ? 1 : -1;
          prev.current.set(q.symbol, q.price);
        }
        setState({ quotes, ticks });
        clearTimeout(flashTimer);
        flashTimer = setTimeout(() => alive && setState((st) => ({ ...st, ticks: {} })), 900);
      } catch {
        /* keep last known quotes */
      }
    };
    const id = setInterval(tick, interval);
    return () => {
      alive = false;
      clearInterval(id);
      clearTimeout(flashTimer);
    };
  }, [interval]);

  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

export const useQuotes = () => useContext(Ctx);
