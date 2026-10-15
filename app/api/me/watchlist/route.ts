import { body } from "@/lib/api";
import { getContent } from "@/lib/store";
import { withUser } from "@/lib/withUser";

export async function POST(req: Request) {
  const b = await body<{ symbol?: string; action?: "add" | "remove" }>(req);
  const symbol = String(b.symbol ?? "");
  const { stocks } = await getContent();
  return withUser((u) => {
    if (!stocks.some((s) => s.symbol === symbol)) return "Unknown symbol.";
    u.watchlist = u.watchlist.filter((s) => s !== symbol);
    if (b.action !== "remove") u.watchlist.unshift(symbol);
  });
}
