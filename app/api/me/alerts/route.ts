import { body } from "@/lib/api";
import { getContent } from "@/lib/store";
import { withUser } from "@/lib/withUser";

export async function POST(req: Request) {
  const b = await body<{ symbol?: string; condition?: string; price?: number }>(req);
  const { stocks } = await getContent();
  const price = Number(b.price);
  return withUser((u) => {
    if (!stocks.some((s) => s.symbol === b.symbol)) return "Unknown symbol.";
    if (!(price > 0)) return "Enter a valid price.";
    if (u.alerts.filter((a) => !a.triggeredAt).length >= 50) return "You can have up to 50 active alerts.";
    u.alerts.unshift({ id: crypto.randomUUID(), symbol: String(b.symbol), condition: b.condition === "below" ? "below" : "above", price, createdAt: new Date().toISOString() });
  });
}

export async function DELETE(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  return withUser((u) => {
    u.alerts = u.alerts.filter((a) => a.id !== id);
  });
}
