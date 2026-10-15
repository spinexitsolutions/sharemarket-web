import { body } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { getQuote } from "@/lib/marketData";
import { notify } from "@/lib/users";
import { withUser } from "@/lib/withUser";

export async function POST(req: Request) {
  const b = await body<{ symbol?: string; side?: string; qty?: number }>(req);
  const side = b.side === "sell" ? "sell" : "buy";
  const qty = Math.floor(Number(b.qty));
  const quote = await getQuote(String(b.symbol ?? ""));
  return withUser((u) => {
    if (!quote) return "Unknown symbol.";
    if (quote.kind === "index") return "Indices can't be traded directly.";
    if (!Number.isFinite(qty) || qty < 1 || qty > 100000) return "Enter a quantity between 1 and 1,00,000.";
    const price = quote.price;
    const value = Math.round(price * qty * 100) / 100;
    const h = u.holdings.find((x) => x.symbol === quote.symbol);
    if (side === "buy") {
      if (value > u.cash) return `Not enough virtual cash. You need ₹${formatPrice(value)}.`;
      u.cash = Math.round((u.cash - value) * 100) / 100;
      if (h) {
        h.avgPrice = Math.round(((h.avgPrice * h.qty + value) / (h.qty + qty)) * 100) / 100;
        h.qty += qty;
      } else u.holdings.push({ symbol: quote.symbol, qty, avgPrice: price });
    } else {
      if (!h || h.qty < qty) return `You only hold ${h?.qty ?? 0} shares of ${quote.symbol}.`;
      h.qty -= qty;
      u.cash = Math.round((u.cash + value) * 100) / 100;
      if (h.qty === 0) u.holdings = u.holdings.filter((x) => x !== h);
    }
    u.orders.unshift({ id: crypto.randomUUID(), symbol: quote.symbol, side, qty, price, at: new Date().toISOString() });
    u.orders = u.orders.slice(0, 500);
    notify(u, `Order executed`, `${side === "buy" ? "Bought" : "Sold"} ${qty} ${quote.symbol} @ ₹${formatPrice(price)}`);
  });
}
