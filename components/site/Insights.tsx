import Link from "next/link";
import type { Post } from "@/lib/types";
import { formatDate } from "@/lib/format";
import { Icon } from "../ui/Icon";
import { PillButton } from "../ui/PillButton";
import { Reveal } from "../ui/Reveal";
import { PostCover } from "./PostCover";
import { SectionHeading } from "./SectionHeading";

export function PostCard({ post, large = false }: { post: Post; large?: boolean }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group block h-full">
      <article className="bezel h-full transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-translate-y-1.5">
        <div className="bezel-core flex h-full flex-col overflow-hidden">
          <div className={`overflow-hidden rounded-[1.4rem] ${large ? "aspect-[16/10]" : "aspect-[16/11]"}`}>
            <div className="h-full w-full transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]">
              <PostCover post={post} />
            </div>
          </div>
          <div className="flex flex-1 flex-col p-6 md:p-7">
            <div className="flex items-center gap-3 text-xs text-mute">
              <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-bone/70">{post.category}</span>
              {formatDate(post.date)} · {post.readTime} min read
            </div>
            <h3 className={`mt-4 font-medium leading-snug tracking-tight ${large ? "text-2xl md:text-3xl" : "text-xl"}`}>{post.title}</h3>
            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-bone/55">{post.excerpt}</p>
            <span className="mt-auto flex items-center gap-2 pt-6 text-sm text-bone/80">
              Read article
              <Icon name="arrowRight" className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

export function Insights({ posts }: { posts: Post[] }) {
  const latest = posts.filter((p) => p.published).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  if (!latest.length) return null;
  return (
    <section id="insights" className="scroll-mt-24 px-4 py-28 md:px-8 md:py-40">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading eyebrow="Insights" title="Research you can" accent="actually read." />
          <Reveal y={20}>
            <PillButton href="/blog" variant="ghost">
              All insights
            </PillButton>
          </Reveal>
        </div>
        <div className="mt-16 grid grid-cols-1 gap-5 md:mt-20 md:grid-cols-2 lg:grid-cols-3">
          {latest.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.1} className={i === 0 ? "md:col-span-2 lg:col-span-1" : ""}>
              <PostCard post={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
