import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { emailLayout, sendEmail } from "./email";
import { getIntegrations } from "./integrations";
import { notify, type Payment, type User } from "./users";
import type { Plan } from "./types";

export async function createRazorpayOrder(amountPaise: number, receipt: string) {
  const { razorpay } = await getIntegrations();
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${razorpay.keyId}:${razorpay.keySecret}`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt }),
    signal: AbortSignal.timeout(10000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.description || `Razorpay error ${res.status}`);
  return data as { id: string; amount: number };
}

export async function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string) {
  const { razorpay } = await getIntegrations();
  const expected = createHmac("sha256", razorpay.keySecret).update(`${orderId}|${paymentId}`).digest("hex");
  return expected.length === signature.length && timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function activatePlan(user: User, plan: Pick<Plan, "id" | "name">, payment?: Payment) {
  const start = user.plan && new Date(user.plan.expiresAt) > new Date() && user.plan.id === plan.id ? new Date(user.plan.expiresAt) : new Date();
  start.setDate(start.getDate() + 30);
  user.plan = { id: plan.id, name: plan.name, expiresAt: start.toISOString() };
  notify(user, `${plan.name} plan active`, `Your ${plan.name} plan is active until ${start.toLocaleDateString("en-IN")}.`);
  if (payment) {
    void sendEmail(
      user.email,
      `Payment receipt — ${plan.name}`,
      emailLayout("Payment received", `Thank you! ₹${payment.amount.toLocaleString("en-IN")} received for the <b>${plan.name}</b> plan.<br/>Order: ${payment.orderId}<br/>Valid until ${start.toLocaleDateString("en-IN")}.`),
    );
  }
}

export async function testRazorpay() {
  const order = await createRazorpayOrder(100, `test_${Date.now()}`);
  return `Connected — test order ${order.id} created (₹1, never charged).`;
}
