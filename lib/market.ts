import type { Candle, Quote, Range, Stock } from "./types";

// Deterministic market simulation: every visitor sees the same smooth,
// continuously moving prices without any server-side state. Used when no
// live data provider is configured in Admin → Integrations, and as a
// fallback when a provider call fails.

export function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function seedOf(s: string) {
  return (hash(s) % 10000) / 1000;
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

const IST = 5.5 * 3600;

export function simulatedQuote(s: Stock, now = Date.now()): Quote {
  const t = now / 1000;
  const dayStart = Math.floor((t + IST) / 86400) * 86400 - IST;
  const seed = seedOf(s.symbol);
  const vol = s.kind === "index" ? 0.012 : 0.028;
  const at = (time: number) => s.price * (1 + drift(seed, time, vol));
  const open = at(dayStart);
  const price = at(t);
  const spark = Array.from({ length: 40 }, (_, i) => at(t - (39 - i) * 90));
  const range = Array.from({ length: 24 }, (_, i) => at(dayStart + ((t - dayStart) * i) / 23));
  const change = price - open;
  const elapsed = Math.min(1, (t - dayStart) / 86400);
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
    prevClose: round(open),
    volume: s.kind === "index" ? 0 : Math.round(((hash(s.symbol) % 900) + 100) * 10000 * elapsed),
    source: "simulated",
  };
}

export function buildQuotes(stocks: Stock[], now = Date.now()): Quote[] {
  return stocks.map((s) => simulatedQuote(s, now));
}

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const RANGE_SPEC: Record<Range, { count: number; step: number; vol: number }> = {
  "1D": { count: 75, step: 300, vol: 0.0015 },
  "1W": { count: 70, step: 1800, vol: 0.003 },
  "1M": { count: 22, step: 86400, vol: 0.012 },
  "6M": { count: 126, step: 86400, vol: 0.013 },
  "1Y": { count: 250, step: 86400, vol: 0.014 },
  "5Y": { count: 260, step: 7 * 86400, vol: 0.03 },
};

/** Simulated OHLC history that ends exactly at `lastPrice`. */
export function simulatedCandles(symbol: string, range: Range, lastPrice: number, now = Date.now()): Candle[] {
  const { count, step, vol } = RANGE_SPEC[range];
  const rand = mulberry32(hash(symbol + range) ^ Math.floor(now / 86400000));
  const end = Math.floor(now / 1000 / step) * step;
  const closes: number[] = new Array(count);
  closes[count - 1] = lastPrice;
  const bias = (hash(symbol) % 3) - 1; // gentle long-term trend per symbol
  for (let i = count - 2; i >= 0; i--) {
    const r = (rand() - 0.5) * 2 * vol - (bias * vol) / 6;
    closes[i] = closes[i + 1] / (1 + r);
  }
  return closes.map((close, i) => {
    const open = i === 0 ? close * (1 + (rand() - 0.5) * vol) : closes[i - 1];
    const high = Math.max(open, close) * (1 + rand() * vol * 0.6);
    const low = Math.min(open, close) * (1 - rand() * vol * 0.6);
    return {
      time: end - (count - 1 - i) * step,
      open: round(open),
      high: round(high),
      low: round(low),
      close: round(close),
      volume: Math.round((0.4 + rand()) * 1e5 * (step / 300)),
    };
  });
}

export interface Fundamentals {
  marketCap: number;
  pe: number;
  pb: number;
  divYield: number;
  roe: number;
  eps: number;
  week52High: number;
  week52Low: number;
  beta: number;
}

export function fundamentalsFor(stock: Stock, price: number, yearCandles: Candle[]): Fundamentals {
  const h = hash(stock.symbol);
  const pe = stock.pe || 12 + (h % 4000) / 100;
  const marketCap = stock.marketCap || Math.round(price * (((h % 500) + 20) * 1e5) / 1e7) * 10;
  return {
    marketCap,
    pe: round(pe),
    pb: round(1 + (h % 900) / 100),
    divYield: round((h % 350) / 100),
    roe: round(8 + (h % 2200) / 100),
    eps: round(price / pe),
    week52High: round(Math.max(...yearCandles.map((c) => c.high), price)),
    week52Low: round(Math.min(...yearCandles.map((c) => c.low), price)),
    beta: round(0.6 + (h % 90) / 100),
  };
}

export function round(n: number) {
  return Math.round(n * 100) / 100;
}
