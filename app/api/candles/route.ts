import { fail, json } from "@/lib/api";
import { getCandles, getQuote } from "@/lib/marketData";
import { getContent } from "@/lib/store";
import type { Range } from "@/lib/types";

const RANGES: Range[] = ["1D", "1W", "1M", "6M", "1Y", "5Y"];

export async function GET(req: Request) {
  const url = new URL(req.url);
  const symbol = url.searchParams.get("symbol") ?? "";
  const range = (RANGES.includes(url.searchParams.get("range") as Range) ? url.searchParams.get("range") : "1M") as Range;
  const stock = (await getContent()).stocks.find((s) => s.symbol === symbol);
  const quote = await getQuote(symbol);
  if (!stock || !quote) return fail("Unknown symbol", 404);
  return json(await getCandles(stock, range, quote.price));
}
