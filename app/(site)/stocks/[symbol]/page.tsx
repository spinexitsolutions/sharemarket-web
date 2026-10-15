import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/store";
import { getCandles, getQuote, getQuotes } from "@/lib/marketData";
import { fundamentalsFor } from "@/lib/market";
import { formatPct, formatPrice } from "@/lib/format";
import { StockChart } from "@/components/stock/StockChart";
import { AlertPanel, DayStats, LivePrice, TradePanel, WatchButton } from "@/components/stock/StockPanels";
import { Sparkline } from "@/components/ui/Sparkline";
import { Reveal } from "@/components/ui/Reveal";
import { Icon } from "@/components/ui/Icon";

export const dynamic = "force-dynamic";

async function load(raw: string) {
  const symbol = decodeURIComponent(raw);
  const { stocks } = await getContent();
  const stock = stocks.find((s) => s.symbol.toLowerCase() === symbol.toLowerCase());
  if (!stock) return null;
  const quote = await getQuote(stock.symbol);
  return quote ? { stock, quote } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ symbol: string }> }): Promise<Metadata> {
  const d = await load((await params).symbol);
  if (!d) return {};
  return {
    title: `${d.stock.symbol} share price — ${d.stock.name}`,
    description: `${d.stock.name} (${d.stock.exchange}: ${d.stock.symbol}) live share price ₹${formatPrice(d.quote.price)}, chart, fundamentals and alerts.`,
  };
}

export default async function StockPage({ params }: { params: Promise<{ symbol: string }> }) {
  const d = await load((await params).symbol);
  if (!d) notFound();
  const { stock, quote } = d;
  const { candles: year } = await getCandles(stock, "1Y", quote.price);
  const f = fundamentalsFor(stock, quote.price, year);
  const peers = (await getQuotes()).filter((q) => q.symbol !== stock.symbol && q.kind === stock.kind && (stock.kind === "index" || q.sector === stock.sector)).slice(0, 4);
  const others = peers.length ? peers : (await getQuotes()).filter((q) => q.symbol !== stock.symbol).slice(0, 4);
  const isStock = stock.kind === "stock";

  const stats: [string, string][] = isStock
    ? [
        ["Market cap", `₹${f.marketCap.toLocaleString("en-IN")} Cr`],
        ["P/E ratio", f.pe.toFixed(2)],
        ["P/B ratio", f.pb.toFixed(2)],
        ["EPS (TTM)", `₹${formatPrice(f.eps)}`],
        ["ROE", `${f.roe.toFixed(1)}%`],
        ["Dividend yield", `${f.divYield.toFixed(2)}%`],
        ["52W high", `₹${formatPrice(f.week52High)}`],
        ["52W low", `₹${formatPrice(f.week52Low)}`],
        ["Beta", f.beta.toFixed(2)],
        ["Prev. close", `₹${formatPrice(quote.prevClose)}`],
        ["Volume", quote.volume.toLocaleString("en-IN")],
        ["Sector", stock.sector],
      ]
    : [
        ["Prev. close", formatPrice(quote.prevClose)],
        ["52W high", formatPrice(f.week52High)],
        ["52W low", formatPrice(f.week52Low)],
        ["Exchange", stock.exchange],
      ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Corporation",
    name: stock.name,
    tickerSymbol: `${stock.exchange}:${stock.symbol}`,
    description: stock.about,
  };

  return (
    <div className="px-4 pb-28 pt-32 md:px-8 md:pt-40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="pointer-events-none absolute left-0 right-0 top-0 -z-10 h-[40rem] bg-[radial-gradient(60%_50%_at_30%_0%,rgba(62,230,160,0.10),transparent)]" />
      <div className="mx-auto max-w-7xl">
        <nav className="flex items-center gap-2 text-xs text-mute">
          <Link href="/markets" className="hover:text-bone">Markets</Link> <span>/</span> <span className="text-bone/70">{stock.symbol}</span>
        </nav>
        <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05] font-mono text-sm hairline">{stock.symbol.slice(0, 2)}</span>
              <div>
                <h1 className="text-2xl font-medium tracking-tight md:text-3xl">{stock.name}</h1>
                <p className="text-sm text-mute">
                  {stock.exchange}: {stock.symbol} · {stock.sector}
                </p>
              </div>
            </div>
            <div className="mt-8">
              <LivePrice symbol={stock.symbol} />
              <DayStats symbol={stock.symbol} />
            </div>
          </div>
          <WatchButton symbol={stock.symbol} />
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <Reveal y={30}>
              <StockChart symbol={stock.symbol} />
            </Reveal>
            <Reveal y={30}>
              <div className="bezel">
                <div className="bezel-core p-6 md:p-8">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-mute">Key statistics</p>
                  <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 md:grid-cols-4">
                    {stats.map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-xs text-mute">{k}</dt>
                        <dd className="mt-1 font-mono text-[15px]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  {isStock && !stock.marketCap && <p className="mt-6 text-[11px] text-mute">Fundamentals are illustrative demo values. Add real figures in Admin → Stocks.</p>}
                </div>
              </div>
            </Reveal>
            {stock.about && (
              <Reveal y={30}>
                <div className="bezel">
                  <div className="bezel-core p-6 md:p-8">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-mute">About</p>
                    <p className="mt-4 text-lg leading-relaxed text-bone/80">{stock.about}</p>
                  </div>
                </div>
              </Reveal>
            )}
          </div>
          <aside className="space-y-5 lg:col-span-4">
            <TradePanel symbol={stock.symbol} tradable={isStock} />
            <AlertPanel symbol={stock.symbol} />
            <Link href={`/assistant?q=${encodeURIComponent(`Tell me about ${stock.name}`)}`} className="group block rounded-[2rem] bg-gradient-to-br from-glow/20 to-up/10 p-6 hairline">
              <p className="flex items-center gap-2 text-sm font-medium"><Icon name="brain" className="h-4 w-4 text-glow" /> Ask AI about {stock.symbol}</p>
              <p className="mt-2 text-sm text-bone/60">Get a plain-language explainer on the business, risks and what to watch.</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm text-bone/80">Open assistant <Icon name="arrowRight" className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </Link>
          </aside>
        </div>

        <div className="mt-20">
          <p className="text-[11px] uppercase tracking-[0.2em] text-mute">{peers.length ? "Peers" : "More to explore"}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((q) => (
              <Link key={q.symbol} href={`/stocks/${encodeURIComponent(q.symbol)}`} className="bezel group">
                <div className="bezel-core p-5 transition-colors group-hover:bg-white/[0.02]">
                  <div className="flex justify-between">
                    <span className="font-medium">{q.symbol}</span>
                    <span className={`text-sm ${q.changePct >= 0 ? "text-up" : "text-down"}`}>{formatPct(q.changePct)}</span>
                  </div>
                  <p className="mt-1 truncate text-xs text-mute">{q.name}</p>
                  <Sparkline data={q.spark} up={q.changePct >= 0} className="mt-4 h-12 w-full" />
                  <p className="mt-2 font-mono text-sm">₹{formatPrice(q.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
