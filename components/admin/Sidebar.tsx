"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "../ui/Icon";

const GROUPS = [
  { title: "Overview", items: [["Dashboard", "/admin", "grid"], ["Users", "/admin/users", "user"], ["Payments", "/admin/payments", "wallet"], ["Leads & messages", "/admin/leads", "mail"]] },
  {
    title: "Home page",
    items: [
      ["Sections & order", "/admin/sections", "layers"],
      ["Hero", "/admin/hero", "spark"],
      ["Stats", "/admin/stats", "chart"],
      ["Manifesto", "/admin/manifesto", "quote"],
      ["Features", "/admin/features", "target"],
      ["How it works", "/admin/steps", "arrowRight"],
      ["Testimonials", "/admin/testimonials", "user"],
      ["Pricing plans", "/admin/plans", "wallet"],
      ["FAQs", "/admin/faqs", "doc"],
      ["Call to action", "/admin/cta", "bolt"],
    ],
  },
  {
    title: "Content",
    items: [
      ["Stocks & indices", "/admin/stocks", "chart"],
      ["IPOs", "/admin/ipos", "bolt"],
      ["Blog posts", "/admin/posts", "doc"],
      ["Pages (legal)", "/admin/pages", "doc"],
      ["Media library", "/admin/media", "layers"],
    ],
  },
  {
    title: "System",
    items: [
      ["Integrations & API keys", "/admin/integrations", "globe"],
      ["Site settings", "/admin/settings", "settings"],
      ["Security", "/admin/security", "shield"],
    ],
  },
] as const;

export function Sidebar({ siteName }: { siteName: string }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.06] bg-ink/80 px-4 py-3 backdrop-blur-xl md:hidden">
        <span className="font-medium">{siteName} · Admin</span>
        <button onClick={() => setOpen((o) => !o)} className="rounded-full bg-white/[0.06] p-2" aria-label="Menu">
          <Icon name={open ? "x" : "menu"} />
        </button>
      </div>
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 shrink-0 overflow-y-auto border-r border-white/[0.06] bg-ink-2 p-5 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] md:sticky md:top-0 md:h-[100dvh] md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-2 px-2 py-2">
          <span className="h-2 w-2 rounded-full bg-up" />
          <span className="font-semibold tracking-tight">{siteName}</span>
          <span className="ml-auto rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] uppercase tracking-[0.15em] text-mute">CMS</span>
        </div>
        <nav className="mt-6 space-y-6">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <p className="px-3 text-[10px] uppercase tracking-[0.2em] text-mute">{g.title}</p>
              <ul className="mt-2 space-y-0.5">
                {g.items.map(([label, href, icon]) => {
                  const active = path === href;
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={() => setOpen(false)}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors duration-300 ${
                          active ? "bg-white/[0.07] text-bone" : "text-bone/60 hover:bg-white/[0.03] hover:text-bone"
                        }`}
                      >
                        <Icon name={icon} className={`h-4 w-4 ${active ? "text-up" : ""}`} />
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="mt-8 space-y-1 border-t border-white/[0.06] pt-4">
          <a href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-bone/60 hover:text-bone">
            <Icon name="external" className="h-4 w-4" /> View website
          </a>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-bone/60 hover:text-down">
            <Icon name="logout" className="h-4 w-4" /> Log out
          </button>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setOpen(false)} />}
    </>
  );
}
