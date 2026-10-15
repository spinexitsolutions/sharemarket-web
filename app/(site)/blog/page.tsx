import type { Metadata } from "next";
import { getContent } from "@/lib/store";
import { PostCard } from "@/components/site/Insights";
import { BlurText } from "@/components/ui/BlurText";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = { title: "Insights" };
export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const { posts } = await getContent();
  const list = posts.filter((p) => p.published).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <section className="relative px-4 pb-28 pt-40 md:px-8 md:pt-48">
      <div className="pointer-events-none absolute -top-40 right-0 -z-10 h-[30rem] w-[40rem] rounded-full bg-glow/15 blur-[140px]" />
      <div className="mx-auto max-w-7xl">
        <span className="eyebrow">Insights</span>
        <h1 className="mt-8 max-w-4xl text-[clamp(3rem,7vw,6rem)] font-medium leading-[0.95] tracking-[-0.045em]">
          <BlurText text="Research you can" inView={false} wordClassName="text-shine" />{" "}
          <BlurText text="actually read." inView={false} delay={0.2} wordClassName="font-serif italic font-normal text-accent" />
        </h1>
        <div className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {list.map((p, i) => (
            <Reveal key={p.id} delay={(i % 3) * 0.08}>
              <PostCard post={p} />
            </Reveal>
          ))}
        </div>
        {!list.length && <p className="mt-16 text-mute">No posts yet. Publish one from the admin panel.</p>}
      </div>
    </section>
  );
}
