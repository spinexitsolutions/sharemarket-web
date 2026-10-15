import { readDb } from "@/lib/users";
import { integrationStatus } from "@/lib/integrations";
import { PageHeader } from "@/components/admin/shared";

export const dynamic = "force-dynamic";

export default async function PaymentsPage() {
  const [{ payments }, status] = await Promise.all([readDb(), integrationStatus()]);
  const paid = payments.filter((p) => p.status === "paid");
  const revenue = paid.filter((p) => p.provider === "razorpay").reduce((s, p) => s + p.amount, 0);
  const demo = paid.filter((p) => p.provider === "demo").reduce((s, p) => s + p.amount, 0);
  const month = paid.filter((p) => new Date(p.createdAt).getMonth() === new Date().getMonth() && new Date(p.createdAt).getFullYear() === new Date().getFullYear());
  const badge = { paid: "bg-up/10 text-up", created: "bg-white/[0.06] text-mute", failed: "bg-down/10 text-down" };
  return (
    <div>
      <PageHeader title="Payments" description={status.razorpay ? "Razorpay is connected — real payments are being accepted." : "Razorpay is not connected — all payments below are demo payments."} />
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Live revenue", `₹${revenue.toLocaleString("en-IN")}`],
          ["Demo payments", `₹${demo.toLocaleString("en-IN")}`],
          ["Paid this month", String(month.length)],
        ].map(([k, v]) => (
          <div key={k} className="bezel"><div className="bezel-core p-6"><p className="text-xs uppercase tracking-[0.15em] text-mute">{k}</p><p className="mt-3 text-3xl font-medium tracking-tight">{v}</p></div></div>
        ))}
      </div>
      <div className="bezel mt-5">
        <div className="bezel-core overflow-x-auto">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="text-[11px] uppercase tracking-[0.15em] text-mute">
              <tr><th className="px-6 py-4 font-normal">Customer</th><th className="px-6 py-4 font-normal">Plan</th><th className="px-6 py-4 text-right font-normal">Amount</th><th className="px-6 py-4 font-normal">Status</th><th className="px-6 py-4 font-normal">Order</th><th className="px-6 py-4 font-normal">Date</th></tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-6 py-4">{p.email}</td>
                  <td className="px-6 py-4">{p.planName}</td>
                  <td className="px-6 py-4 text-right font-mono">₹{p.amount.toLocaleString("en-IN")}</td>
                  <td className="px-6 py-4"><span className={`rounded-full px-2.5 py-1 text-xs ${badge[p.status]}`}>{p.status}</span>{p.provider === "demo" && <span className="ml-2 text-[10px] uppercase text-mute">demo</span>}</td>
                  <td className="px-6 py-4 font-mono text-xs text-mute">{p.orderId}</td>
                  <td className="px-6 py-4 text-mute">{new Date(p.createdAt).toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!payments.length && <p className="p-12 text-center text-sm text-mute">No payments yet.</p>}
        </div>
      </div>
    </div>
  );
}
