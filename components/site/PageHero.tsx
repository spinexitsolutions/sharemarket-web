import { BlurText } from "../ui/BlurText";
import { Reveal } from "../ui/Reveal";

export function PageHero({ eyebrow, title, accent, description, glow = "up" }: { eyebrow: string; title: string; accent: string; description?: string; glow?: "up" | "glow" }) {
  return (
    <section className="relative overflow-hidden px-4 pb-12 pt-36 md:px-8 md:pt-44">
      <div className="grid-fade pointer-events-none absolute inset-0 -z-10" />
      <div className={`pointer-events-none absolute -top-40 left-1/2 -z-10 h-[30rem] w-[50rem] -translate-x-1/2 rounded-full blur-[140px] ${glow === "up" ? "bg-up/15" : "bg-glow/20"}`} />
      <div className="mx-auto max-w-7xl">
        <Reveal y={16}>
          <span className="eyebrow">{eyebrow}</span>
        </Reveal>
        <h1 className="mt-7 max-w-4xl text-[clamp(2.8rem,7vw,6rem)] font-medium leading-[0.95] tracking-[-0.045em]">
          <BlurText text={title} inView={false} wordClassName="text-shine" />{" "}
          <BlurText text={accent} inView={false} delay={0.2} wordClassName="font-serif italic font-normal text-accent pr-1" />
        </h1>
        {description && (
          <Reveal delay={0.3} y={20}>
            <p className="mt-6 max-w-xl text-base text-bone/55 md:text-lg">{description}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
