import type { Stat } from "@/lib/types";
import { Counter } from "../ui/Counter";
import { Reveal } from "../ui/Reveal";

export function Stats({ stats }: { stats: Stat[] }) {
  return (
    <section className="px-4 py-24 md:px-8 md:py-32">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-14 md:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.id} delay={i * 0.08} className="relative border-l border-white/[0.08] pl-5 md:pl-7">
            <p className="text-[clamp(1.8rem,4.6vw,4rem)] font-medium leading-none tracking-[-0.04em] text-shine">
              <Counter value={s.value} decimals={s.decimals} prefix={s.prefix} suffix={s.suffix} />
            </p>
            <p className="mt-3 text-sm text-mute">{s.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
