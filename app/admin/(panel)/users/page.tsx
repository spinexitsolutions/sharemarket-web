import { readDb, publicUser } from "@/lib/users";
import { getContent } from "@/lib/store";
import { getQuotes } from "@/lib/marketData";
import { UsersTable } from "@/components/admin/UsersTable";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const [{ users }, { plans }, quotes] = await Promise.all([readDb(), getContent(), getQuotes()]);
  const price = new Map(quotes.map((q) => [q.symbol, q.price]));
  const rows = users
    .map((u) => {
      const p = publicUser(u);
      const holdingsValue = u.holdings.reduce((s, h) => s + (price.get(h.symbol) ?? h.avgPrice) * h.qty, 0);
      return { ...p, netWorth: u.cash + holdingsValue };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return <UsersTable initial={rows} plans={plans.map((p) => ({ id: p.id, name: p.name }))} />;
}
