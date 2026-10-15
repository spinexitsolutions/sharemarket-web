import type { Testimonial } from "@/lib/types";
import { Icon } from "../ui/Icon";
import { SectionHeading } from "./SectionHeading";

function Card({ t }: { t: Testimonial }) {
  return (
    <figure className="bezel w-[20rem] shrink-0 md:w-[26rem]">
      <div className="bezel-core flex h-full flex-col justify-between gap-8 p-7">
        <div>
          <div className="flex gap-0.5 text-[#ffd27a]">
            {Array.from({ length: 5 }).map((_, i) => (
              <Icon key={i} name="star" className={`h-3.5 w-3.5 ${i < t.rating ? "fill-current" : "opacity-30"}`} />
            ))}
          </div>
          <blockquote className="mt-5 text-[17px] leading-relaxed text-bone/85">“{t.quote}”</blockquote>
        </div>
        <figcaption className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-up/40 to-glow/40 text-sm font-medium">
            {t.name
              .split(" ")
              .map((p) => p[0])
              .join("")
              .slice(0, 2)}
          </span>
          <div>
            <p className="text-sm font-medium">{t.name}</p>
            <p className="text-xs text-mute">{t.role}</p>
          </div>
        </figcaption>
      </div>
    </figure>
  );
}

export function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) return null;
  const half = Math.ceil(items.length / 2);
  const rowA = items.length > 3 ? items.slice(0, half) : items;
  const rowB = items.length > 3 ? items.slice(half) : items;
  return (
    <section className="overflow-hidden py-28 md:py-40">
      <div className="px-4 md:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="Investor stories" title="Loved by people who" accent="sleep well." align="center" />
        </div>
      </div>
      <div className="mask-x mt-16 space-y-5 md:mt-24">
        {[rowA, rowB].map((row, r) => (
          <div key={r} className="overflow-hidden">
            <div
              className={`flex w-max gap-5 hover:[animation-play-state:paused] ${r ? "animate-marquee-reverse" : "animate-marquee"}`}
              style={{ ["--marquee-duration" as string]: `${Math.max(30, row.length * 12)}s` }}
            >
              {[...row, ...row, ...row, ...row].map((t, i) => (
                <Card key={`${t.id}-${i}`} t={t} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
