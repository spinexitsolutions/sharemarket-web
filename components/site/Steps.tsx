"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { Step } from "@/lib/types";
import { Reveal } from "../ui/Reveal";
import { BlurText } from "../ui/BlurText";

export function Steps({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    const measure = () => {
      if (!track.current) return;
      setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth + 64));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [steps.length]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const progress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section ref={ref} id="how" className="relative" style={{ height: `calc(100dvh + ${distance}px)` }}>
      <div className="sticky top-0 flex h-[100dvh] flex-col justify-center overflow-hidden">
        <div className="mx-auto mb-12 flex w-full max-w-7xl items-end justify-between gap-6 px-4 md:mb-16 md:px-8">
          <div>
            <Reveal y={20}>
              <span className="eyebrow">How it works</span>
            </Reveal>
            <h2 className="mt-6 text-[clamp(2.4rem,5.5vw,4.6rem)] font-medium leading-[0.98] tracking-[-0.04em]">
              <BlurText text="Four steps to" wordClassName="text-shine" />{" "}
              <BlurText text="conviction." delay={0.2} wordClassName="font-serif italic font-normal text-accent" />
            </h2>
          </div>
          <div className="hidden w-48 md:block">
            <div className="h-px w-full bg-white/10">
              <motion.div style={{ scaleX: progress }} className="h-px origin-left bg-up" />
            </div>
            <p className="mt-2 text-right font-mono text-xs text-mute">scroll →</p>
          </div>
        </div>

        <motion.div ref={track} style={{ x }} className="flex w-max gap-5 pl-4 pr-8 md:gap-6 md:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          {steps.map((s, i) => (
            <div key={s.id} className={`bezel w-[82vw] shrink-0 sm:w-[26rem] ${i % 2 ? "md:rotate-[1.2deg]" : "md:-rotate-[1.2deg]"}`}>
              <div className="bezel-core relative flex h-[22rem] flex-col justify-between overflow-hidden p-8 md:h-[26rem]">
                <span className="pointer-events-none absolute -right-4 -top-10 font-serif text-[12rem] italic leading-none text-white/[0.04]">{i + 1}</span>
                <span className="font-mono text-xs text-up">STEP 0{i + 1}</span>
                <div>
                  <h3 className="text-3xl font-medium tracking-tight">{s.title}</h3>
                  <p className="mt-4 text-[15px] leading-relaxed text-bone/55">{s.description}</p>
                </div>
              </div>
            </div>
          ))}
          <div className="flex w-[70vw] shrink-0 items-center sm:w-[24rem]">
            <p className="font-serif text-5xl italic leading-tight text-bone/80 md:text-6xl">
              And then,
              <br />
              <span className="text-accent">let it compound.</span>
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
