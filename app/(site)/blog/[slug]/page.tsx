import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/store";
import { formatDate } from "@/lib/format";
import { PostCover } from "@/components/site/PostCover";
import { BlurText } from "@/components/ui/BlurText";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { PostCard } from "@/components/site/Insights";

export const dynamic = "force-dynamic";

async function findPost(slug: string) {
  const { posts } = await getContent();
  const post = posts.find((p) => p.slug === slug && p.published);
  return { post, others: posts.filter((p) => p.published && p.slug !== slug).slice(0, 2) };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { post } = await findPost((await params).slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { post, others } = await findPost((await params).slug);
  if (!post) notFound();

  const blocks = post.content.split(/\n\s*\n/).filter(Boolean);

  return (
    <article className="px-4 pb-28 pt-36 md:px-8 md:pt-44">
      <div className="mx-auto max-w-3xl">
        <Link href="/blog" className="inline-flex items-center gap-2 text-sm text-bone/60 hover:text-bone">
          <Icon name="arrowRight" className="h-4 w-4 rotate-180" /> All insights
        </Link>
        <div className="mt-8 flex items-center gap-3 text-xs text-mute">
          <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-bone/70">{post.category}</span>
          {formatDate(post.date)} · {post.readTime} min read · {post.author}
        </div>
        <h1 className="mt-6 text-[clamp(2.4rem,5.5vw,4.2rem)] font-medium leading-[1] tracking-[-0.04em]">
          <BlurText text={post.title} inView={false} stagger={0.04} wordClassName="text-shine" />
        </h1>
        <Reveal delay={0.3}>
          <p className="mt-6 text-lg text-bone/60">{post.excerpt}</p>
        </Reveal>
      </div>
      <Reveal delay={0.4} className="mx-auto mt-14 max-w-5xl">
        <div className="bezel">
          <div className="bezel-core aspect-[21/9] overflow-hidden">
            <PostCover post={post} />
          </div>
        </div>
      </Reveal>
      <div className="mx-auto mt-16 max-w-2xl space-y-6 text-[17px] leading-[1.8] text-bone/75">
        {blocks.map((b, i) =>
          b.startsWith("## ") ? (
            <h2 key={i} className="pt-6 text-2xl font-medium tracking-tight text-bone">
              {b.slice(3)}
            </h2>
          ) : (
            <Reveal key={i} y={24}>
              <p className={i === 0 ? "first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-up" : ""}>{b}</p>
            </Reveal>
          ),
        )}
      </div>
      {others.length > 0 && (
        <div className="mx-auto mt-28 max-w-5xl">
          <p className="text-[11px] uppercase tracking-[0.2em] text-mute">Keep reading</p>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {others.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
