import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/store";
import { BlurText } from "@/components/ui/BlurText";

export const dynamic = "force-dynamic";

async function find(slug: string) {
  return (await getContent()).pages.find((p) => p.slug === slug);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await find((await params).slug);
  return p ? { title: p.title } : {};
}

export default async function StaticPage({ params }: { params: Promise<{ slug: string }> }) {
  const page = await find((await params).slug);
  if (!page) notFound();
  return (
    <article className="px-4 pb-28 pt-40 md:px-8 md:pt-48">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-[clamp(2.4rem,6vw,4.5rem)] font-medium leading-none tracking-[-0.04em]">
          <BlurText text={page.title} inView={false} wordClassName="text-shine" />
        </h1>
        <div className="mt-12 space-y-5 text-[16px] leading-[1.8] text-bone/70">
          {page.content.split(/\n\s*\n/).filter(Boolean).map((b, i) =>
            b.startsWith("## ") ? (
              <div key={i}>
                <h2 className="pt-4 text-xl font-medium text-bone">{b.split("\n")[0].slice(3)}</h2>
                {b.split("\n").slice(1).join(" ") && <p className="mt-3">{b.split("\n").slice(1).join(" ")}</p>}
              </div>
            ) : (
              <p key={i}>{b}</p>
            ),
          )}
        </div>
      </div>
    </article>
  );
}
