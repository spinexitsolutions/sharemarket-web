import { body, fail, json } from "@/lib/api";
import { isAdmin } from "@/lib/auth";
import { getContent } from "@/lib/store";
import { mutateDb, notify, STARTING_CASH } from "@/lib/users";

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return fail("Unauthorized", 401);
  const b = await body<{ id?: string; disabled?: boolean; planId?: string | null; verified?: boolean; resetPortfolio?: boolean }>(req);
  const { plans } = await getContent();
  const ok = await mutateDb((db) => {
    const u = db.users.find((x) => x.id === b.id);
    if (!u) return false;
    if (typeof b.disabled === "boolean") u.disabled = b.disabled;
    if (typeof b.verified === "boolean") u.verified = b.verified;
    if (b.planId === null) u.plan = null;
    else if (b.planId) {
      const plan = plans.find((p) => p.id === b.planId);
      if (plan) {
        const exp = new Date();
        exp.setDate(exp.getDate() + 30);
        u.plan = { id: plan.id, name: plan.name, expiresAt: exp.toISOString() };
        notify(u, `${plan.name} plan granted`, "An administrator activated this plan on your account.");
      }
    }
    if (b.resetPortfolio) {
      u.cash = STARTING_CASH;
      u.holdings = [];
      u.orders = [];
    }
    return true;
  });
  return ok ? json({ ok: true }) : fail("User not found", 404);
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) return fail("Unauthorized", 401);
  const id = new URL(req.url).searchParams.get("id");
  await mutateDb((db) => {
    db.users = db.users.filter((u) => u.id !== id);
  });
  return json({ ok: true });
}
