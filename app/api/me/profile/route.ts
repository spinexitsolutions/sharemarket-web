import { body } from "@/lib/api";
import { hashPassword, STARTING_CASH, verifyPassword } from "@/lib/users";
import { withUser } from "@/lib/withUser";

export async function POST(req: Request) {
  const b = await body<{ name?: string; currentPassword?: string; newPassword?: string; resetPortfolio?: boolean }>(req);
  return withUser((u) => {
    if (b.name !== undefined) u.name = String(b.name).trim().slice(0, 80) || u.name;
    if (b.newPassword !== undefined) {
      if (!verifyPassword(String(b.currentPassword ?? ""), u.passwordHash)) return "Current password is wrong.";
      if (String(b.newPassword).length < 8) return "New password must be at least 8 characters.";
      u.passwordHash = hashPassword(String(b.newPassword));
    }
    if (b.resetPortfolio) {
      u.cash = STARTING_CASH;
      u.holdings = [];
      u.orders = [];
    }
  });
}
