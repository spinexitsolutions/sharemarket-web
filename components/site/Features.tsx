"use client";

import { motion } from "framer-motion";
import type { Feature } from "@/lib/types";
import { Icon } from "../ui/Icon";
import { EXPO } from "../ui/motion";
import { SectionHeading } from "./SectionHeading";

const SPAN: Record<Feature["size"], string> = {
  lg: "md:col-span-4 md:row-span-2",
  md: "md:col-span-2 md:row-span-2",
  sm: "md:col-span-2",
};

function Visual({ size, index }: { size: Feature["size"]; index: number }) {
  if (size === "lg") {
    // Animated candle cluster
    const candles = Array.from({ length: 22 }, (_, i) => {
      const o = 50 + Math.sin(i * 0.9) * 18 + i * 1.2;
      const c = o + Math.sin(i * 2.3 + 1) * 14;
      return { o, c, h: Math.max(o, c) + 6 + (i % 3) * 3, l: Math.min(o, c) - 6 - (i % 4) * 2 };
    });
    return (
      <svg viewBox="0 0 220 120" className="mt-auto h-44 w-full md:h-56" preserveAspectRatio="none">
        {candles.map((k, i) => {
          const up = k.c >= k.o;
          const x = 6 + i * 9.6;
          const color = up ? "#3ee6a0" : "#ff6b81";
          return (
            <motion.g
              key={i}
              initial={{ opacity: 0, scaleY: 0 }}
              whileInView={{ opacity: 1, scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.3 + i * 0.04, ease: EXPO }}
              style={{ transformOrigin: `${x}px 120px` }}
            >
              <line x1={x + 2.5} x2={x + 2.5} y1={120 - k.h} y2={120 - k.l} stroke={color} strokeOpacity="0.6" strokeWidth="0.8" />
              <rect x={x} y={120 - Math.max(k.o, k.c)} width="5" height={Math.max(2, Math.abs(k.c - k.o))} rx="1" fill={color} fillOpacity={up ? 0.9 : 0.7} />
            </motion.g>
          );
        })}
      </svg>
    );
  }
  if (size === "md") {
    return (
      <div className="relative mt-auto flex h-36 items-center justify-center">
        {[0, 1, 2].map((r) => (
          <motion.span
            key={r}
            className="absolute rounded-full border border-white/[0.08]"
            style={{ width: 70 + r * 50, height: 70 + r * 50 }}
            animate={{ scale: [1, 1.06, 1], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 4, delay: r * 0.6 + index * 0.2, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
        <span className="h-3 w-3 rounded-full bg-up shadow-[0_0_30px_6px_rgba(62,230,160,0.45)]" />
      </div>
    );
  }
  return null;
}

export function Features({ features }: { features: Feature[] }) {
  return (
    <section id="features" className="scroll-mt-24 px-4 py-28 md:px-8 md:py-40">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Why investors switch"
          title="Everything you need."
          accent="Nothing you don't."
          description="A research desk, a risk manager and a calm voice of reason, folded into one beautifully quiet app."
        />
        <div className="mt-16 grid auto-rows-[minmax(13rem,auto)] grid-flow-dense grid-cols-1 gap-4 md:mt-24 md:grid-cols-6">
          {features.map((f, i) => (
            <motion.div
              key={f.id}
              className={`bezel group ${SPAN[f.size] ?? SPAN.sm}`}
              initial={{ opacity: 0, y: 60, filter: "blur(14px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 1.1, delay: (i % 3) * 0.1, ease: EXPO }}
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
                e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
              }}
            >
              <div className="bezel-core relative flex h-full flex-col overflow-hidden p-7 md:p-8">
                <div
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                  style={{ background: "radial-gradient(380px circle at var(--x) var(--y), rgba(62,230,160,0.09), transparent 60%)" }}
                />
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.04] text-up hairline transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-translate-y-1 group-hover:rotate-[-6deg]">
                  <Icon name={f.icon} className="h-5 w-5" />
                </span>
                <h3 className={`mt-6 font-medium tracking-tight ${f.size === "lg" ? "text-3xl md:text-4xl" : "text-xl"}`}>{f.title}</h3>
                <p className={`mt-3 leading-relaxed text-bone/55 ${f.size === "lg" ? "max-w-md text-base" : "text-sm"}`}>{f.description}</p>
                <Visual size={f.size} index={i} />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
