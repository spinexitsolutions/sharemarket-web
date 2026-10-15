import Link from "next/link";
import { getContent, getLeads } from "@/lib/store";
import { buildQuotes } from "@/lib/market";
import { formatPct, formatPrice } from "@/lib/format";
import { Icon } from "@/components/ui/Icon";
import { Sparkline } from "@/components/ui/Sparkline";

export default async function Dashboard() {
  const [c, leads] = await Promise.all([getContent(), getLeads()]);
  const quotes = buildQuotes(c.stocks).slice(0, 4);
  const published = c.posts.filter((p) => p.published).length;
  const week = leads.filter((l) => Date.now() - new Date(l.createdAt).getTime() < 7 * 864e5).length;

  const cards = [
    { label: "Subscribers", value: leads.length, sub: `+${week} this week`, href: "/admin/leads", icon: "mail" },
    { label: "Blog posts", value: c.posts.length, sub: `${published} published`, href: "/admin/posts", icon: "doc" },
    { label: "Tracked symbols", value: c.stocks.length, sub: "in live ticker", href: "/admin/stocks", icon: "chart" },
    { label: "Active sections", value: c.settings.sections.filter((s) => s.enabled).length, sub: `of ${c.settings.sections.length} on home`, href: "/admin/sections", icon: "layers" },
  ];

  const quick = [
    ["Edit hero", "/admin/hero"],
    ["Write a post", "/admin/posts"],
    ["Add a stock", "/admin/stocks"],
    ["Update pricing", "/admin/plans"],
  ];

  return (
    <div>
      <div className="mb-10">
        <p className="text-sm text-mute">Welcome back</p>
        <h1 className="mt-1 text-4xl font-medium tracking-tight">
          {c.settings.siteName} <span className="font-serif italic text-accent">dashboard</span>
        </h1>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((k) => (
          <Link key={k.label} href={k.href} className="bezel group">
            <div className="bezel-core p-6">
              <div className="flex items-center justify-between text-mute">
                <span className="text-xs uppercase tracking-[0.15em]">{k.label}</span>
                <Icon name={k.icon} className="h-4 w-4 transition-colors group-hover:text-up" />
              </div>
              <p className="mt-4 text-4xl font-medium tracking-tight">{k.value}</p>
              <p className="mt-1 text-xs text-mute">{k.sub}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        <div className="bezel xl:col-span-2">
          <div className="bezel-core p-6">
            <p className="text-xs uppercase tracking-[0.15em] text-mute">Market snapshot</p>
            <ul className="mt-4 divide-y divide-white/[0.05]">
              {quotes.map((q) => (
                <li key={q.symbol} className="flex items-center justify-between gap-4 py-3">
                  <span className="w-32 truncate text-sm font-medium">{q.symbol}</span>
                  <Sparkline data={q.spark} up={q.changePct >= 0} className="hidden h-8 w-32 sm:block" />
                  <span className="font-mono text-sm">₹{formatPrice(q.price)}</span>
                  <span className={`w-20 text-right text-sm ${q.changePct >= 0 ? "text-up" : "text-down"}`}>{formatPct(q.changePct)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="bezel">
          <div className="bezel-core p-6">
            <p className="text-xs uppercase tracking-[0.15em] text-mute">Quick actions</p>
            <ul className="mt-4 space-y-2">
              {quick.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="group flex items-center justify-between rounded-2xl bg-white/[0.03] px-4 py-3 text-sm hairline hover:bg-white/[0.06]">
                    {label}
                    <Icon name="arrow" className="h-4 w-4 text-mute transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-up" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-6 bezel">
        <div className="bezel-core p-6">
          <p className="text-xs uppercase tracking-[0.15em] text-mute">Latest subscribers</p>
          <ul className="mt-4 space-y-2 text-sm">
            {leads.slice(0, 5).map((l) => (
              <li key={l.id} className="flex justify-between">
                <span>{l.email}</span>
                <span className="text-mute">{new Date(l.createdAt).toLocaleDateString("en-IN")}</span>
              </li>
            ))}
            {!leads.length && <li className="text-mute">No subscribers yet.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
