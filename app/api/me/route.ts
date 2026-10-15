import { fail, json } from "@/lib/api";
import { evaluateAlerts } from "@/lib/alerts";
import { getQuotes } from "@/lib/marketData";
import { currentUserId } from "@/lib/userAuth";
import { mutateDb, publicUser, readDb } from "@/lib/users";

export const dynamic = "force-dynamic";

export async function GET() {
  const id = await currentUserId();
  if (!id) return json({ user: null });
  const quotes = await getQuotes();
  const existing = (await readDb()).users.find((u) => u.id === id);
  if (!existing || existing.disabled) return json({ user: null });
  // Only take the write lock when an alert actually fires.
  const needsWrite = existing.alerts.some((a) => !a.triggeredAt);
  const user = needsWrite
    ? await mutateDb((db) => {
        const u = db.users.find((x) => x.id === id)!;
        evaluateAlerts(u, quotes);
        return u;
      })
    : existing;
  return user ? json({ user: publicUser(user) }) : fail("Not found", 404);
}
