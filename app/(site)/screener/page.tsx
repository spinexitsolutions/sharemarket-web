import { getContent } from "@/lib/store";
import { getQuotes } from "@/lib/marketData";
import { fundamentalsFor, simulatedCandles } from "@/lib/market";
import { PageHero } from "@/components/site/PageHero";
import { Screener } from "@/components/pages/Screener";

export const metadata = { title: "Stock screener" };
export const dynamic = "force-dynamic";

export default async function ScreenerPage() {
  const [{ stocks }, quotes] = await Promise.all([getContent(), getQuotes()]);
  const meta = stocks
    .filter((s) => s.kind === "stock")
    .map((s) => {
      const price = quotes.find((q) => q.symbol === s.symbol)?.price ?? s.price;
      const f = fundamentalsFor(s, price, simulatedCandles(s.symbol, "1Y", price));
      return { symbol: s.symbol, marketCap: f.marketCap, pe: f.pe, divYield: f.divYield, roe: f.roe };
    });
  return (
    <>
      <PageHero eyebrow="Screener" title="Find your next" accent="great stock." description="Filter by valuation, quality and momentum. Results update live as prices move." />
      <section className="px-4 pb-28 md:px-8">
        <Screener meta={meta} />
      </section>
    </>
  );
}
