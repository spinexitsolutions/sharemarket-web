import { body, fail, json } from "@/lib/api";
import { getIntegrations } from "@/lib/integrations";
import { activatePlan, createRazorpayOrder } from "@/lib/payments";
import { getContent } from "@/lib/store";
import { currentUserId } from "@/lib/userAuth";
import { mutateDb, readDb } from "@/lib/users";

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail("Please log in to subscribe.", 401);
  const { planId } = await body<{ planId?: string }>(req);
  const plan = (await getContent()).plans.find((p) => p.id === planId);
  if (!plan) return fail("Unknown plan.", 404);
  const user = (await readDb()).users.find((u) => u.id === userId);
  if (!user) return fail("Please log in to subscribe.", 401);

  if (plan.price <= 0) {
    await mutateDb((db) => activatePlan(db.users.find((u) => u.id === userId)!, plan));
    return json({ mode: "free", activated: true });
  }

  const { razorpay } = await getIntegrations();
  const live = Boolean(razorpay.keyId && razorpay.keySecret);
  let orderId: string;
  if (live) {
    try {
      orderId = (await createRazorpayOrder(Math.round(plan.price * 100), `nv_${Date.now()}`)).id;
    } catch (e) {
      return fail((e as Error).message, 502);
    }
  } else {
    orderId = `demo_${crypto.randomUUID().slice(0, 12)}`;
  }

  await mutateDb((db) => {
    db.payments.unshift({
      id: crypto.randomUUID(),
      userId,
      email: user.email,
      planId: plan.id,
      planName: plan.name,
      amount: plan.price,
      status: "created",
      provider: live ? "razorpay" : "demo",
      orderId,
      createdAt: new Date().toISOString(),
    });
  });

  return json({
    mode: live ? "razorpay" : "demo",
    orderId,
    keyId: live ? razorpay.keyId : undefined,
    amount: Math.round(plan.price * 100),
    plan: { id: plan.id, name: plan.name, price: plan.price },
    prefill: { name: user.name, email: user.email },
  });
}
