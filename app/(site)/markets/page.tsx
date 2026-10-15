import type { Metadata } from "next";
import { MarketsBoard } from "@/components/site/Markets";
import { BlurText } from "@/components/ui/BlurText";
import { Ticker } from "@/components/site/Ticker";

export const metadata: Metadata = { title: "Live markets" };
export const dynamic = "force-dynamic";

export default function MarketsPage() {
  return (
    <>
      <section className="relative overflow-hidden px-4 pb-16 pt-40 md:px-8 md:pt-48">
        <div className="grid-fade pointer-events-none absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[30rem] w-[50rem] -translate-x-1/2 rounded-full bg-up/15 blur-[140px]" />
        <div className="mx-auto max-w-7xl">
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-up" /> Streaming now
          </span>
          <h1 className="mt-8 text-[clamp(3rem,8vw,7rem)] font-medium leading-[0.92] tracking-[-0.045em]">
            <BlurText text="Live" inView={false} wordClassName="text-shine" />{" "}
            <BlurText text="markets." inView={false} delay={0.15} wordClassName="font-serif italic font-normal text-accent" />
          </h1>
        </div>
      </section>
      <Ticker />
      <section className="px-4 py-20 md:px-8">
        <MarketsBoard heading={false} />
        <p className="mx-auto mt-6 max-w-7xl text-xs text-mute">Prices are simulated for demonstration and refresh every few seconds.</p>
      </section>
    </>
  );
}
