"use client";

import { useState } from "react";
import type { Lead } from "@/lib/types";
import { Icon } from "../ui/Icon";
import { Button, PageHeader } from "./shared";

export function LeadsTable({ initial }: { initial: Lead[] }) {
  const [leads, setLeads] = useState(initial);

  async function remove(id: string) {
    if (!confirm("Delete this lead?")) return;
    await fetch(`/api/admin/leads?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    setLeads((l) => l.filter((x) => x.id !== id));
  }

  function exportCsv() {
    const rows = [["type", "email", "name", "message", "createdAt"], ...leads.map((l) => [l.type, l.email, l.name ?? "", l.message ?? "", l.createdAt])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "leads.csv";
    a.click();
  }

  return (
    <div>
      <PageHeader title="Leads & messages" description="Newsletter subscribers and contact-form messages from the website.">
        <Button onClick={exportCsv} disabled={!leads.length}>
          Export CSV
        </Button>
      </PageHeader>
      <div className="bezel">
        <div className="bezel-core overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="text-[11px] uppercase tracking-[0.15em] text-mute">
              <tr>
                <th className="px-6 py-4 font-normal">Email</th>
                <th className="px-6 py-4 font-normal">Type</th>
                <th className="px-6 py-4 font-normal">Date</th>
                <th className="px-6 py-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {leads.map((l) => (
                <tr key={l.id} className="hover:bg-white/[0.02]">
                  <td className="px-6 py-4">
                    <p>{l.email}</p>
                    {l.name && <p className="text-xs text-mute">{l.name}</p>}
                    {l.message && <p className="mt-1 max-w-md whitespace-pre-wrap text-xs text-bone/70">{l.message}</p>}
                  </td>
                  <td className="px-6 py-4">
                    <span className="rounded-full bg-up/10 px-2.5 py-1 text-xs text-up">{l.type}</span>
                  </td>
                  <td className="px-6 py-4 text-mute">{new Date(l.createdAt).toLocaleString("en-IN")}</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => remove(l.id)} className="text-mute hover:text-down" aria-label="Delete">
                      <Icon name="trash" className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!leads.length && <p className="p-12 text-center text-sm text-mute">No leads yet. Subscribers from the website CTA will appear here.</p>}
        </div>
      </div>
    </div>
  );
}
