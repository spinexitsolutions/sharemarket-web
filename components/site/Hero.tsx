"use client";

import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import type { Hero as HeroData } from "@/lib/types";
import { formatPct, formatPrice } from "@/lib/format";
import { BlurText } from "../ui/BlurText";
import { Counter } from "../ui/Counter";
import { Icon } from "../ui/Icon";
import { PillButton } from "../ui/PillButton";
import { EXPO } from "../ui/motion";
import { useQuotes } from "./QuotesProvider";

const RANGES = ["1D", "1W", "1M", "1Y"] as const;

function seriesFor(range: (typeof RANGES)[number], end: number, live: number[]) {
  if (range === "1D") return live;
  const n = 48;
  const amp = { "1W": 0.025, "1M": 0.06, "1Y": 0.22 }[range];
  const seed = { "1W": 1.3, "1M": 2.7, "1Y": 4.1 }[range];
  const pts: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const trend = (1 - amp) + amp * t;
    const wobble = 0.35 * amp * Math.sin(t * 9 + seed) + 0.18 * amp * Math.sin(t * 23 + seed * 2);
    pts.push(end * (trend + wobble * (1 - t * 0.85)));
  }
  pts[n - 1] = end;
  return pts;
}

function HeroChart({ data, up }: { data: number[]; up: boolean }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const d = data
    .map((v, i) => `${i ? "L" : "M"}${((i / (data.length - 1)) * 400).toFixed(1)},${(150 - ((v - min) / span) * 120 - 15).toFixed(1)}`)
    .join(" ");
  const color = up ? "#3ee6a0" : "#ff6b81";
  const lastY = 150 - ((data[data.length - 1] - min) / span) * 120 - 15;
  return (
    <svg viewBox="0 0 400 160" className="h-44 w-full overflow-visible md:h-52" preserveAspectRatio="none">
      <defs>
        <linearGradient id="hero-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[30, 70, 110].map((y) => (
        <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="white" strokeOpacity="0.05" strokeDasharray="2 6" />
      ))}
      <motion.path
        key={`f-${d.length}-${up}`}
        d={`${d} L400,160 L0,160 Z`}
        fill="url(#hero-fill)"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.4 }}
      />
      <motion.path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1, d }}
        transition={{ pathLength: { duration: 2, ease: EXPO, delay: 0.6 }, d: { duration: 0.8, ease: EXPO } }}
      />
      <motion.circle
        cx="400"
        r="4"
        fill={color}
        animate={{ cy: lastY }}
        transition={{ duration: 0.8, ease: EXPO }}
        style={{ filter: `drop-shadow(0 0 8px ${color})` }}
      />
    </svg>
  );
}

export function Hero({ hero }: { hero: HeroData }) {
  const ref = useRef<HTMLElement>(null);
  const { quotes } = useQuotes();
  const [range, setRange] = useState<(typeof RANGES)[number]>("1D");

  const index = quotes.find((q) => q.kind === "index") ?? quotes[0];
  const stocks = quotes.filter((q) => q.kind === "stock");
  const gainer = [...stocks].sort((a, b) => b.changePct - a.changePct)[0];
  const loser = [...stocks].sort((a, b) => a.changePct - b.changePct)[0];
  const series = useMemo(() => (index ? seriesFor(range, index.price, index.spark) : []), [range, index]);
  const up = series.length > 1 ? series[series.length - 1] >= series[0] : true;

  // pointer parallax
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 });
  const sy = useSpring(my, { stiffness: 60, damping: 20 });
  const rotX = useTransform(sy, [-0.5, 0.5], [7, -7]);
  const rotY = useTransform(sx, [-0.5, 0.5], [-9, 9]);
  const orbX = useTransform(sx, [-0.5, 0.5], [-60, 60]);
  const orbY = useTransform(sy, [-0.5, 0.5], [-40, 40]);
  const spotX = useTransform(sx, (v) => `${(v + 0.5) * 100}%`);
  const spotY = useTransform(sy, (v) => `${(v + 0.5) * 100}%`);

  // scroll-out choreography
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const textBlur = useTransform(scrollYProgress, [0, 0.7], ["blur(0px)", "blur(10px)"]);
  const cardY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const cardScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);

  return (
    <section
      ref={ref}
      className="relative isolate min-h-[100dvh] overflow-hidden px-4 pb-20 pt-32 md:px-8 md:pt-40"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
    >
      {/* Background */}
      <div className="grid-fade pointer-events-none absolute inset-0 -z-10" />
      <motion.div style={{ x: orbX, y: orbY }} className="pointer-events-none absolute -left-40 top-10 -z-10 h-[38rem] w-[38rem] rounded-full bg-up/20 blur-[140px]" />
      <motion.div
        style={{ x: useTransform(orbX, (v) => -v), y: useTransform(orbY, (v) => -v) }}
        className="pointer-events-none absolute -right-40 top-40 -z-10 h-[34rem] w-[34rem] rounded-full bg-glow/25 blur-[140px]"
      />
      <motion.div
        className="pointer-events-none absolute inset-0 -z-10 hidden md:block"
        style={{
          background: useTransform([spotX, spotY], ([x, y]) => `radial-gradient(500px circle at ${x} ${y}, rgba(255,255,255,0.06), transparent 60%)`),
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-ink" />

      <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-12 lg:gap-10">
        <motion.div style={{ y: textY, opacity: textOpacity, filter: textBlur }} className="lg:col-span-7">
          <motion.span
            className="eyebrow"
            initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1, delay: 0.3, ease: EXPO }}
          >
            <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-up" />
            {hero.eyebrow}
          </motion.span>

          <h1 className="mt-8 text-[clamp(3.2rem,8.5vw,7.8rem)] font-medium leading-[0.92] tracking-[-0.045em]">
            <BlurText text={hero.titleLine1} inView={false} delay={0.45} className="block" wordClassName="text-shine" />
            <span className="block">
              <BlurText text={hero.titleAccent} inView={false} delay={0.65} wordClassName="font-serif italic font-normal tracking-[-0.02em] text-accent pr-2" />
            </span>
            <BlurText text={hero.titleLine3} inView={false} delay={0.85} className="block" wordClassName="text-shine" />
          </h1>

          <motion.p
            className="mt-8 max-w-xl text-base leading-relaxed text-bone/60 md:text-lg"
            initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1.2, delay: 1.15, ease: EXPO }}
          >
            {hero.subtitle}
          </motion.p>

          <motion.div
            className="mt-10 flex flex-wrap items-center gap-3"
            initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1.2, delay: 1.3, ease: EXPO }}
          >
            <PillButton href={hero.primaryHref}>{hero.primaryLabel}</PillButton>
            <PillButton href={hero.secondaryHref} variant="ghost" icon="arrowRight">
              {hero.secondaryLabel}
            </PillButton>
          </motion.div>

          <motion.div
            className="mt-12 flex items-center gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 1.6 }}
          >
            <div className="flex -space-x-2.5">
              {["#3ee6a0", "#a28bff", "#ffd27a", "#7cc8ff"].map((c, i) => (
                <span
                  key={c}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-semibold text-ink ring-2 ring-ink"
                  style={{ background: c }}
                >
                  {"ARFV"[i]}
                </span>
              ))}
            </div>
            <div className="text-[13px] leading-tight text-bone/55">
              <div className="flex gap-0.5 text-[#ffd27a]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Icon key={i} name="star" className="h-3 w-3 fill-current" />
                ))}
              </div>
              {hero.trustText}
            </div>
          </motion.div>
        </motion.div>

        {/* Live terminal card */}
        <motion.div style={{ y: cardY, scale: cardScale }} className="relative lg:col-span-5 [perspective:1400px]">
          <motion.div
            initial={{ opacity: 0, y: 80, rotateX: 18, filter: "blur(20px)" }}
            animate={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
            transition={{ duration: 1.6, delay: 0.7, ease: EXPO }}
          >
            <motion.div style={{ rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }} className="bezel">
              <div className="bezel-core relative overflow-hidden p-6 md:p-7">
                <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-up/10 blur-3xl" />
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-mute">{hero.portfolioLabel}</p>
                    <p className="mt-2 text-3xl font-medium tracking-tight md:text-4xl">
                      <Counter value={hero.portfolioValue} prefix="₹" />
                    </p>
                    <p className="mt-1 text-sm text-up">+₹18,240.50 today</p>
                  </div>
                  <span className="flex items-center gap-1.5 rounded-full bg-up/10 px-2.5 py-1 text-[11px] font-medium text-up">
                    <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-up" /> LIVE
                  </span>
                </div>

                {index && (
                  <div className="mt-6">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="text-bone/70">
                        {index.symbol} <span className="ml-2 font-mono text-bone">{formatPrice(index.price)}</span>
                      </span>
                      <span className={index.changePct >= 0 ? "text-up" : "text-down"}>{formatPct(index.changePct)}</span>
                    </div>
                    <HeroChart data={series} up={up} />
                    <div className="mt-3 flex gap-1 rounded-full bg-white/[0.03] p-1 hairline">
                      {RANGES.map((r) => (
                        <button
                          key={r}
                          onClick={() => setRange(r)}
                          className="relative flex-1 rounded-full py-1.5 text-[11px] font-medium text-bone/60 transition-colors duration-500"
                        >
                          {range === r && (
                            <motion.span layoutId="range-pill" className="absolute inset-0 rounded-full bg-white/10" transition={{ duration: 0.6, ease: EXPO }} />
                          )}
                          <span className={`relative ${range === r ? "text-bone" : ""}`}>{r}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>

          {/* Floating cards */}
          {gainer && (
            <motion.div
              className="absolute -right-4 -top-12 hidden animate-float md:block lg:-right-10"
              initial={{ opacity: 0, scale: 0.8, filter: "blur(12px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 1.2, delay: 1.5, ease: EXPO }}
            >
              <div className="rounded-2xl bg-ink-3/80 p-3.5 pr-5 backdrop-blur-xl hairline shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)]">
                <p className="text-[10px] uppercase tracking-[0.2em] text-mute">Top gainer</p>
                <div className="mt-1.5 flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-up/15 text-up">
                    <Icon name="chart" className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium">{gainer.symbol}</p>
                    <p className="text-xs text-up">{formatPct(gainer.changePct)}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
          {loser && (
            <motion.div
              className="absolute -bottom-16 -left-4 hidden md:block lg:-left-16"
              style={{ animation: "float 8s ease-in-out -3s infinite" }}
              initial={{ opacity: 0, scale: 0.8, filter: "blur(12px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 1.2, delay: 1.7, ease: EXPO }}
            >
              <div className="max-w-[15rem] rounded-2xl bg-ink-3/80 p-4 backdrop-blur-xl hairline shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)]">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-glow">
                  <Icon name="brain" className="h-3.5 w-3.5" /> AI signal
                </div>
                <p className="mt-2 text-[13px] leading-snug text-bone/80">
                  {loser.symbol} is {Math.abs(loser.changePct).toFixed(1)}% {loser.changePct < 0 ? "down" : "up"} on light volume. No change to long-term thesis.
                </p>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>

      <motion.div
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-mute md:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2, duration: 1 }}
      >
        Scroll
        <span className="relative h-10 w-px overflow-hidden bg-white/10">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-bone"
            animate={{ y: ["-100%", "200%"] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: EXPO }}
          />
        </span>
      </motion.div>
    </section>
  );
}
