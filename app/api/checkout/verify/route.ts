import { body, fail, json } from "@/lib/api";
import { activatePlan, verifyRazorpaySignature } from "@/lib/payments";
import { getContent } from "@/lib/store";
import { currentUserId } from "@/lib/userAuth";
import { mutateDb } from "@/lib/users";

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return fail("Please log in.", 401);
  const b = await body<{ orderId?: string; paymentId?: string; signature?: string; failed?: boolean }>(req);
  const orderId = String(b.orderId ?? "");
  const { plans } = await getContent();

  const result = await mutateDb(async (db) => {
    const payment = db.payments.find((p) => p.orderId === orderId && p.userId === userId);
    if (!payment) return { error: "Order not found." };
    if (payment.status === "paid") return { ok: true };
    if (b.failed) {
      payment.status = "failed";
      return { error: "Payment was not completed." };
    }
    if (payment.provider === "razorpay") {
      if (!(await verifyRazorpaySignature(orderId, String(b.paymentId ?? ""), String(b.signature ?? "")))) {
        payment.status = "failed";
        return { error: "Payment signature could not be verified." };
      }
      payment.paymentId = String(b.paymentId);
    } else {
      payment.paymentId = `demo_pay_${Date.now()}`;
    }
    payment.status = "paid";
    const plan = plans.find((p) => p.id === payment.planId) ?? { id: payment.planId, name: payment.planName };
    activatePlan(db.users.find((u) => u.id === userId)!, plan, payment);
    return { ok: true };
  });
  return "error" in result ? fail(result.error!) : json(result);
}
