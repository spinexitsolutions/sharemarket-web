import Link from "next/link";
import { getNews } from "@/lib/news";
import { formatDate } from "@/lib/format";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { Icon } from "@/components/ui/Icon";

export const metadata = { title: "Market news" };
export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const { items, source } = await getNews();
  const [lead, ...rest] = items;
  return (
    <>
      <PageHero eyebrow={source === "live" ? "Live headlines" : "Latest"} title="Market" accent="news." description="The stories moving Indian markets today." />
      <section className="px-4 pb-28 md:px-8">
        <div className="mx-auto max-w-7xl">
          {lead && (
            <Reveal>
              <a href={lead.url} target={lead.url.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="bezel group block">
                <div className="bezel-core grid overflow-hidden md:grid-cols-2">
                  <div className="aspect-[16/10] overflow-hidden bg-gradient-to-br from-up/30 via-ink-3 to-glow/30 md:aspect-auto">
                    {lead.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={lead.image} alt="" className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
                    )}
                  </div>
                  <div className="flex flex-col justify-center p-8 md:p-10">
                    <p className="text-xs text-mute">{lead.source} · {formatDate(lead.publishedAt)}</p>
                    <h2 className="mt-4 text-2xl font-medium leading-snug tracking-tight md:text-3xl">{lead.title}</h2>
                    <p className="mt-4 text-bone/60">{lead.description}</p>
                    <span className="mt-6 inline-flex items-center gap-2 text-sm">Read story <Icon name="arrow" className="h-4 w-4" /></span>
                  </div>
                </div>
              </a>
            </Reveal>
          )}
          <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((n, i) => (
              <Reveal key={n.url + i} delay={(i % 3) * 0.06}>
                <a href={n.url} target={n.url.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="bezel group block h-full">
                  <div className="bezel-core flex h-full flex-col p-6 transition-colors group-hover:bg-white/[0.02]">
                    <p className="text-xs text-mute">{n.source} · {formatDate(n.publishedAt)}</p>
                    <h3 className="mt-3 font-medium leading-snug">{n.title}</h3>
                    <p className="mt-2 line-clamp-3 text-sm text-bone/55">{n.description}</p>
                    <span className="mt-auto pt-5 text-sm text-bone/70 group-hover:text-up">Read →</span>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
          {source === "demo" && (
            <p className="mt-10 text-xs text-mute">
              Showing the site&apos;s own articles. Connect a GNews API key in Admin → Integrations for live headlines. <Link href="/blog" className="text-up">All insights →</Link>
            </p>
          )}
        </div>
      </section>
    </>
  );
}
