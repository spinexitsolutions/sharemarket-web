import type { Quote, Stock } from "./types";

// Deterministic market simulation: every visitor sees the same smooth,
// continuously moving prices without any server-side state. Swap
// `buildQuotes` for a real market-data provider when you have API keys.

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 1000;
}

function drift(seed: number, t: number, vol: number) {
  return (
    vol *
    (0.55 * Math.sin(t / 5400 + seed) +
      0.25 * Math.sin(t / 1300 + seed * 2.1) +
      0.13 * Math.sin(t / 210 + seed * 3.7) +
      0.07 * Math.sin(t / 23 + seed * 5.3))
  );
}

export function buildQuotes(stocks: Stock[], now = Date.now()): Quote[] {
  const t = now / 1000;
  const istOffset = 5.5 * 3600;
  const dayStart = Math.floor((t + istOffset) / 86400) * 86400 - istOffset;

  return stocks.map((s) => {
    const seed = hash(s.symbol);
    const vol = s.kind === "index" ? 0.012 : 0.028;
    const at = (time: number) => s.price * (1 + drift(seed, time, vol));
    const open = at(dayStart);
    const price = at(t);
    const spark = Array.from({ length: 40 }, (_, i) => at(t - (39 - i) * 90));
    const range = Array.from({ length: 24 }, (_, i) => at(dayStart + ((t - dayStart) * i) / 23));
    const change = price - open;
    return {
      symbol: s.symbol,
      name: s.name,
      exchange: s.exchange,
      sector: s.sector,
      kind: s.kind,
      price: round(price),
      change: round(change),
      changePct: round((change / open) * 100),
      high: round(Math.max(...range, price)),
      low: round(Math.min(...range, price)),
      spark: spark.map(round),
    };
  });
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}
