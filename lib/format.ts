const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2, minimumFractionDigits: 2 });

export function formatPrice(n: number) {
  return inr.format(n);
}

export function formatPct(n: number) {
  return `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;
}

export function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/** ₹ amount with the sign in front of the symbol: -₹1,234.50 / +₹1,234.50 */
export function formatInr(n: number, signed = false) {
  return `${n < 0 ? "-" : signed ? "+" : ""}₹${formatPrice(Math.abs(n))}`;
}
