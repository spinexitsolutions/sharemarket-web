"use client";

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import type { Manifesto as ManifestoData } from "@/lib/types";

function Word({ children, progress, range, className = "" }: { children: string; progress: MotionValue<number>; range: [number, number]; className?: string }) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  const blur = useTransform(progress, range, ["blur(6px)", "blur(0px)"]);
  const y = useTransform(progress, range, [6, 0]);
  return (
    <motion.span style={{ opacity, filter: blur, y }} className={`mr-[0.25em] inline-block ${className}`}>
      {children}
    </motion.span>
  );
}

export function Manifesto({ data }: { data: ManifestoData }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.45"] });
  const words = data.text.split(/\s+/);
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section className="relative px-4 py-32 md:px-8 md:py-48">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex items-center gap-4">
          <span className="eyebrow">{data.eyebrow}</span>
          <div className="h-px flex-1 overflow-hidden bg-white/[0.06]">
            <motion.div style={{ scaleX: lineScale }} className="h-full origin-left bg-gradient-to-r from-up to-glow" />
          </div>
        </div>
        <div ref={ref}>
          <p className="text-[clamp(1.9rem,4.4vw,4rem)] font-medium leading-[1.12] tracking-[-0.03em]">
            {words.map((w, i) => {
              const start = i / words.length;
              // Wrap words in *asterisks* in the CMS to render them as serif accents.
              const accent = /^\*.+\*[.,!?;:]?$/.test(w);
              return (
                <Word
                  key={i}
                  progress={scrollYProgress}
                  range={[start, start + 1 / words.length]}
                  className={accent ? "font-serif italic font-normal text-accent pr-1" : ""}
                >
                  {accent ? w.replace(/\*/g, "") : w}
                </Word>
              );
            })}
          </p>
        </div>
      </div>
    </section>
  );
}
