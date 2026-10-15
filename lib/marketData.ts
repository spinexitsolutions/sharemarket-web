import "server-only";
import { getContent } from "./store";
import { getIntegrations, type Integrations } from "./integrations";
import { round, simulatedCandles, simulatedQuote } from "./market";
import type { Candle, Quote, Range, Stock } from "./types";

// Live market data with caching and graceful fallback to the simulator.

const TIMEOUT = 6000;
let quoteCache: { at: number; key: string; quotes: Quote[] } | null = null;
let inflight: Promise<Quote[]> | null = null;
const history = new Map<string, number[]>(); // rolling price history for sparklines
const candleCache = new Map<string, { at: number; candles: Candle[] }>();

export let lastProviderError: string | null = null;

async function fetchJson(url: string, init?: RequestInit) {
  let res: Response;
  try {
    res = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT), cache: "no-store" });
  } catch (e) {
    const timeout = (e as Error).name === "TimeoutError";
    throw new Error(`Could not reach ${new URL(url).host} (${timeout ? "timed out" : "network error"}). Check the server's internet access.`);
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.message || body?.error || `HTTP ${res.status}`);
  return body;
}

function sparkFor(symbol: string, price: number, prevClose: number, fallback: number[]) {
  const h = history.get(symbol) ?? [];
  if (h[h.length - 1] !== price) h.push(price);
  if (h.length > 40) h.shift();
  history.set(symbol, h);
  if (h.length >= 8) return h;
  // Not enough real ticks yet: rescale the simulated shape between previous close and live price.
  const min = Math.min(...fallback);
  const max = Math.max(...fallback);
  const span = max - min || 1;
  const first = fallback[0];
  const last = fallback[fallback.length - 1];
  return fallback.map((v, i) => {
    const t = i / (fallback.length - 1);
    const base = prevClose + (price - prevClose) * t;
    const wobble = ((v - (first + (last - first) * t)) / span) * Math.abs(price - prevClose || price * 0.004);
    return round(base + wobble);
  });
}

function liveQuote(s: Stock, price: number, prevClose: number, high: number, low: number, volume: number): Quote {
  const sim = simulatedQuote(s);
  const change = price - prevClose;
  return {
    ...sim,
    price: round(price),
    prevClose: round(prevClose),
    change: round(change),
    changePct: prevClose ? round((change / prevClose) * 100) : 0,
    high: round(high || price),
    low: round(low || price),
    volume: Math.round(volume || 0),
    spark: sparkFor(s.symbol, round(price), prevClose, sim.spark),
    source: "live",
  };
}

// ---- Twelve Data -------------------------------------------------------
function tdSymbol(s: Stock) {
  return s.providerSymbol || s.symbol;
}

async function twelveDataQuotes(stocks: Stock[], key: string): Promise<Map<string, Quote>> {
  const out = new Map<string, Quote>();
  const groups = new Map<string, Stock[]>();
  for (const s of stocks) groups.set(s.exchange, [...(groups.get(s.exchange) ?? []), s]);
  for (const [exchange, list] of groups) {
    const symbols = list.map(tdSymbol);
    const url = `https://api.twelvedata.com/quote?symbol=${encodeURIComponent(symbols.join(","))}&exchange=${encodeURIComponent(exchange)}&apikey=${encodeURIComponent(key)}`;
    const data = await fetchJson(url);
    if (data?.status === "error") throw new Error(data.message);
    for (const s of list) {
      const q = symbols.length === 1 ? data : data?.[tdSymbol(s)];
      if (!q || q.status === "error" || !q.close) continue;
      out.set(s.symbol, liveQuote(s, Number(q.close), Number(q.previous_close), Number(q.high), Number(q.low), Number(q.volume)));
    }
  }
  return out;
}

const TD_INTERVAL: Record<Range, [string, number]> = {
  "1D": ["5min", 75],
  "1W": ["30min", 70],
  "1M": ["1day", 22],
  "6M": ["1day", 126],
  "1Y": ["1day", 250],
  "5Y": ["1week", 260],
};

async function twelveDataCandles(s: Stock, range: Range, key: string): Promise<Candle[]> {
  const [interval, size] = TD_INTERVAL[range];
  const url = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(tdSymbol(s))}&exchange=${encodeURIComponent(s.exchange)}&interval=${interval}&outputsize=${size}&timezone=Asia/Kolkata&apikey=${encodeURIComponent(key)}`;
  const data = await fetchJson(url);
  if (data?.status === "error" || !Array.isArray(data?.values)) throw new Error(data?.message || "No data");
  return (data.values as Record<string, string>[])
    .map((v) => ({
      time: Math.floor(new Date(v.datetime.replace(" ", "T") + "+05:30").getTime() / 1000),
      open: Number(v.open),
      high: Number(v.high),
      low: Number(v.low),
      close: Number(v.close),
      volume: Number(v.volume || 0),
    }))
    .reverse();
}

// ---- Zerodha Kite Connect ---------------------------------------------
const KITE_INDEX: Record<string, string> = { "NIFTY 50": "NSE:NIFTY 50", BANKNIFTY: "NSE:NIFTY BANK", SENSEX: "BSE:SENSEX" };

function kiteSymbol(s: Stock) {
  return s.providerSymbol || KITE_INDEX[s.symbol] || `${s.exchange}:${s.symbol}`;
}

async function kiteQuotes(stocks: Stock[], m: Integrations["market"]): Promise<Map<string, Quote>> {
  const qs = stocks.map((s) => `i=${encodeURIComponent(kiteSymbol(s))}`).join("&");
  const data = await fetchJson(`https://api.kite.trade/quote?${qs}`, {
    headers: { "X-Kite-Version": "3", Authorization: `token ${m.kiteApiKey}:${m.kiteAccessToken}` },
  });
  const out = new Map<string, Quote>();
  for (const s of stocks) {
    const q = data?.data?.[kiteSymbol(s)];
    if (!q?.last_price) continue;
    out.set(s.symbol, liveQuote(s, q.last_price, q.ohlc?.close || q.last_price, q.ohlc?.high, q.ohlc?.low, q.volume));
  }
  return out;
}

// ---- Public API ---------------------------------------------------------
async function loadQuotes(stocks: Stock[], i: Integrations): Promise<Quote[]> {
  const m = i.market;
  let live = new Map<string, Quote>();
  try {
    if (m.provider === "twelvedata" && m.twelvedataKey) live = await twelveDataQuotes(stocks, m.twelvedataKey);
    else if (m.provider === "kite" && m.kiteApiKey && m.kiteAccessToken) live = await kiteQuotes(stocks, m);
    lastProviderError = null;
  } catch (e) {
    lastProviderError = (e as Error).message;
    console.warn("[market] provider failed, using simulator:", lastProviderError);
  }
  return stocks.map((s) => live.get(s.symbol) ?? simulatedQuote(s));
}

export async function getQuotes(): Promise<Quote[]> {
  const [{ stocks }, i] = await Promise.all([getContent(), getIntegrations()]);
  if (i.market.provider === "simulated") return stocks.map((s) => simulatedQuote(s));
  const key = `${i.market.provider}:${stocks.map((s) => s.symbol + (s.providerSymbol ?? "")).join(",")}`;
  const ttl = Math.max(5, i.market.cacheSeconds || 15) * 1000;
  if (quoteCache && quoteCache.key === key && Date.now() - quoteCache.at < ttl) return quoteCache.quotes;
  inflight ??= loadQuotes(stocks, i).finally(() => (inflight = null));
  const quotes = await inflight;
  quoteCache = { at: Date.now(), key, quotes };
  return quotes;
}

export async function getQuote(symbol: string) {
  const quotes = await getQuotes();
  return quotes.find((q) => q.symbol.toLowerCase() === symbol.toLowerCase()) ?? null;
}

export async function getCandles(stock: Stock, range: Range, lastPrice: number): Promise<{ candles: Candle[]; source: "live" | "simulated" }> {
  const i = await getIntegrations();
  if (i.market.provider === "twelvedata" && i.market.twelvedataKey) {
    const k = `${stock.symbol}:${range}`;
    const hit = candleCache.get(k);
    if (hit && Date.now() - hit.at < (range === "1D" ? 60_000 : 600_000)) return { candles: hit.candles, source: "live" };
    try {
      const candles = await twelveDataCandles(stock, range, i.market.twelvedataKey);
      if (candles.length) {
        candleCache.set(k, { at: Date.now(), candles });
        return { candles, source: "live" };
      }
    } catch (e) {
      console.warn("[market] candles failed:", (e as Error).message);
    }
  }
  return { candles: simulatedCandles(stock.symbol, range, lastPrice), source: "simulated" };
}

/** Used by the admin "Test connection" button. */
export async function testMarketProvider(): Promise<string> {
  const [{ stocks }, i] = await Promise.all([getContent(), getIntegrations()]);
  const sample = stocks.filter((s) => s.kind === "stock").slice(0, 2);
  if (i.market.provider === "simulated") return "Simulated mode is active — no API key needed.";
  const res =
    i.market.provider === "twelvedata" ? await twelveDataQuotes(sample, i.market.twelvedataKey) : await kiteQuotes(sample, i.market);
  if (!res.size) throw new Error("Connected, but no quotes came back. Check the symbols / provider symbol mapping.");
  return [...res.values()].map((q) => `${q.symbol} ₹${q.price}`).join(", ");
}
