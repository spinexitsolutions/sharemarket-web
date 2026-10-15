import "server-only";
import { emailLayout, sendEmail } from "./email";
import { formatPrice } from "./format";
import { notify, type User } from "./users";
import type { Quote } from "./types";

/** Marks alerts that have crossed their level. Returns true if anything changed. */
export function evaluateAlerts(user: User, quotes: Quote[]) {
  let changed = false;
  for (const a of user.alerts) {
    if (a.triggeredAt) continue;
    const q = quotes.find((x) => x.symbol === a.symbol);
    if (!q) continue;
    const hit = a.condition === "above" ? q.price >= a.price : q.price <= a.price;
    if (!hit) continue;
    a.triggeredAt = new Date().toISOString();
    const msg = `${a.symbol} is now ₹${formatPrice(q.price)} — ${a.condition} your alert at ₹${formatPrice(a.price)}.`;
    notify(user, `Price alert: ${a.symbol}`, msg);
    void sendEmail(user.email, `Price alert: ${a.symbol}`, emailLayout(`${a.symbol} hit your alert`, msg));
    changed = true;
  }
  return changed;
}
