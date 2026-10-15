"use client";

import { Fragment, useMemo, useState } from "react";
import type { PublicUser } from "@/lib/users";
import { formatPrice } from "@/lib/format";
import { Icon } from "../ui/Icon";
import { Button, PageHeader, useToast } from "./shared";

type Row = PublicUser & { netWorth: number };

export function UsersTable({ initial, plans }: { initial: Row[]; plans: { id: string; name: string }[] }) {
  const [rows, setRows] = useState(initial);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const toast = useToast();

  const list = useMemo(() => rows.filter((r) => !q || r.email.includes(q.toLowerCase()) || r.name.toLowerCase().includes(q.toLowerCase())), [rows, q]);

  async function patch(id: string, data: Record<string, unknown>, local: Partial<Row>, msg: string) {
    const res = await fetch("/api/admin/users", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...data }) });
    if (!res.ok) return toast.show("Update failed", false);
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...local } : x)));
    toast.show(msg);
  }

  async function remove(r: Row) {
    if (!confirm(`Permanently delete ${r.email}?`)) return;
    await fetch(`/api/admin/users?id=${r.id}`, { method: "DELETE" });
    setRows((x) => x.filter((u) => u.id !== r.id));
    toast.show("User deleted");
  }

  function exportCsv() {
    const data = [["name", "email", "verified", "plan", "netWorth", "createdAt", "lastLoginAt"], ...rows.map((r) => [r.name, r.email, r.verified, r.planActive ? r.plan?.name : "Free", r.netWorth.toFixed(2), r.createdAt, r.lastLoginAt ?? ""])];
    const csv = data.map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "users.csv";
    a.click();
  }

  return (
    <div>
      <PageHeader title="Users" description={`${rows.length} registered · ${rows.filter((r) => r.planActive).length} on paid plans`}>
        <input className="field !w-64 !rounded-full" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} />
        <Button onClick={exportCsv} disabled={!rows.length}>Export CSV</Button>
      </PageHeader>
      <div className="bezel">
        <div className="bezel-core overflow-x-auto">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead className="text-[11px] uppercase tracking-[0.15em] text-mute">
              <tr>
                <th className="px-6 py-4 font-normal">User</th>
                <th className="px-6 py-4 font-normal">Plan</th>
                <th className="px-6 py-4 text-right font-normal">Paper net worth</th>
                <th className="px-6 py-4 font-normal">Joined</th>
                <th className="px-6 py-4 font-normal">Status</th>
                <th className="px-6 py-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {list.map((r) => (
                <Fragment key={r.id}>
                  <tr className="cursor-pointer hover:bg-white/[0.02]" onClick={() => setOpen(open === r.id ? null : r.id)}>
                    <td className="px-6 py-4">
                      <p className="font-medium">{r.name}</p>
                      <p className="text-xs text-mute">{r.email}</p>
                    </td>
                    <td className="px-6 py-4">{r.planActive ? <span className="rounded-full bg-up/10 px-2.5 py-1 text-xs text-up">{r.plan!.name}</span> : <span className="text-mute">Free</span>}</td>
                    <td className="px-6 py-4 text-right font-mono">₹{formatPrice(r.netWorth)}</td>
                    <td className="px-6 py-4 text-mute">{new Date(r.createdAt).toLocaleDateString("en-IN")}</td>
                    <td className="px-6 py-4">
                      {r.disabled ? <span className="text-down">Disabled</span> : r.verified ? <span className="text-up">Active</span> : <span className="text-[#ffd27a]">Unverified</span>}
                    </td>
                    <td className="px-6 py-4 text-right"><Icon name={open === r.id ? "up" : "down"} className="ml-auto h-4 w-4 text-mute" /></td>
                  </tr>
                  {open === r.id && (
                    <tr className="bg-white/[0.015]">
                      <td colSpan={6} className="px-6 py-5">
                        <div className="grid gap-6 md:grid-cols-3">
                          <div className="space-y-1 text-xs text-mute">
                            <p>Cash: <span className="font-mono text-bone">₹{formatPrice(r.cash)}</span></p>
                            <p>Holdings: <span className="text-bone">{r.holdings.length}</span> · Orders: <span className="text-bone">{r.orders.length}</span></p>
                            <p>Watchlist: <span className="text-bone">{r.watchlist.join(", ") || "—"}</span></p>
                            <p>Alerts: <span className="text-bone">{r.alerts.length}</span> · Last login: <span className="text-bone">{r.lastLoginAt ? new Date(r.lastLoginAt).toLocaleString("en-IN") : "—"}</span></p>
                          </div>
                          <div>
                            <p className="mb-2 text-xs text-mute">Grant plan (30 days)</p>
                            <div className="flex gap-2">
                              <select className="field" defaultValue="" id={`plan-${r.id}`}>
                                <option value="">— remove plan —</option>
                                {plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                              </select>
                              <Button
                                onClick={() => {
                                  const v = (document.getElementById(`plan-${r.id}`) as HTMLSelectElement).value;
                                  const plan = plans.find((p) => p.id === v);
                                  patch(r.id, { planId: v || null }, { planActive: Boolean(plan), plan: plan ? { id: plan.id, name: plan.name, expiresAt: new Date(Date.now() + 30 * 864e5).toISOString() } : null }, "Plan updated");
                                }}
                              >
                                Apply
                              </Button>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-start gap-2 md:justify-end">
                            {!r.verified && <Button onClick={() => patch(r.id, { verified: true }, { verified: true }, "Marked verified")}>Verify</Button>}
                            <Button onClick={() => patch(r.id, { resetPortfolio: true }, { cash: 1_000_000, holdings: [], orders: [], netWorth: 1_000_000 }, "Portfolio reset")}>Reset portfolio</Button>
                            <Button onClick={() => patch(r.id, { disabled: !r.disabled }, { disabled: !r.disabled }, r.disabled ? "User enabled" : "User disabled")}>{r.disabled ? "Enable" : "Disable"}</Button>
                            <Button variant="danger" onClick={() => remove(r)}><Icon name="trash" className="h-4 w-4" /></Button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
          {!list.length && <p className="p-12 text-center text-sm text-mute">No users yet. Sign-ups from the website appear here.</p>}
        </div>
      </div>
      {toast.node}
    </div>
  );
}
