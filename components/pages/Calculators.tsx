"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { EXPO } from "../ui/motion";

const TABS = [
  ["sip", "SIP"],
  ["lumpsum", "Lumpsum"],
  ["goal", "Goal planner"],
  ["cagr", "CAGR"],
] as const;
type Tab = (typeof TABS)[number][0];

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

function Slider({ label, value, set, min, max, step, fmt }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step: number; fmt: (n: number) => string }) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-sm">
        <span className="text-bone/70">{label}</span>
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => set(Math.min(max, Math.max(min, Number(e.target.value) || min)))}
          className="w-32 rounded-lg bg-up/10 px-2 py-1 text-right font-mono text-up outline-none"
          aria-label={label}
        />
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} className="mt-3 w-full accent-[#3ee6a0]" />
      <span className="mt-1 flex justify-between text-[11px] text-mute"><span>{fmt(min)}</span><span>{fmt(max)}</span></span>
    </label>
  );
}

function GrowthChart({ invested, value }: { invested: number[]; value: number[] }) {
  const max = Math.max(...value, ...invested, 1);
  const pts = (arr: number[]) => arr.map((v, i) => `${(i / Math.max(1, arr.length - 1)) * 300},${150 - (v / max) * 140}`).join(" ");
  return (
    <svg viewBox="0 0 300 150" className="h-48 w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="calc-v" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#3ee6a0" stopOpacity="0.35" /><stop offset="100%" stopColor="#3ee6a0" stopOpacity="0" /></linearGradient>
        <linearGradient id="calc-i" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#7c5cff" stopOpacity="0.35" /><stop offset="100%" stopColor="#7c5cff" stopOpacity="0" /></linearGradient>
      </defs>
      <motion.polygon key={`v${value.at(-1)}`} points={`0,150 ${pts(value)} 300,150`} fill="url(#calc-v)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} />
      <motion.polyline key={`vl${value.at(-1)}`} points={pts(value)} fill="none" stroke="#3ee6a0" strokeWidth="1.5" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease: EXPO }} />
      <polygon points={`0,150 ${pts(invested)} 300,150`} fill="url(#calc-i)" />
      <polyline points={pts(invested)} fill="none" stroke="#7c5cff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Result({ items, invested, value }: { items: [string, string, string?][]; invested?: number[]; value?: number[] }) {
  return (
    <div className="flex h-full flex-col">
      <div className="grid gap-4 sm:grid-cols-3">
        {items.map(([k, v, c]) => (
          <div key={k}>
            <p className="text-xs text-mute">{k}</p>
            <motion.p key={v} initial={{ opacity: 0, y: 8, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.5, ease: EXPO }} className={`mt-1 font-mono text-xl md:text-2xl ${c ?? ""}`}>
              {v}
            </motion.p>
          </div>
        ))}
      </div>
      {invested && value && (
        <div className="mt-auto pt-8">
          <GrowthChart invested={invested} value={value} />
          <div className="mt-2 flex gap-5 text-xs text-mute">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-glow" /> Invested</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-up" /> Value</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function Calculators({ initial = "sip" }: { initial?: Tab }) {
  const [tab, setTab] = useState<Tab>(initial);
  const [monthly, setMonthly] = useState(10000);
  const [lump, setLump] = useState(500000);
  const [rate, setRate] = useState(12);
  const [years, setYears] = useState(15);
  const [goal, setGoal] = useState(10000000);
  const [start, setStart] = useState(100000);
  const [end, setEnd] = useState(250000);

  const sip = useMemo(() => {
    const r = rate / 1200;
    const inv: number[] = [];
    const val: number[] = [];
    for (let y = 0; y <= years; y++) {
      const n = y * 12;
      inv.push(monthly * n);
      val.push(r ? monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r) : monthly * n);
    }
    return { inv, val };
  }, [monthly, rate, years]);

  const lumpsum = useMemo(() => {
    const inv = Array.from({ length: years + 1 }, () => lump);
    const val = inv.map((_, y) => lump * Math.pow(1 + rate / 100, y));
    return { inv, val };
  }, [lump, rate, years]);

  const goalMonthly = useMemo(() => {
    const r = rate / 1200;
    const n = years * 12;
    return r ? goal / (((Math.pow(1 + r, n) - 1) / r) * (1 + r)) : goal / n;
  }, [goal, rate, years]);

  const cagr = years > 0 && start > 0 ? (Math.pow(end / start, 1 / years) - 1) * 100 : 0;

  return (
    <div className="mx-auto max-w-7xl">
      <div className="inline-flex gap-1 overflow-x-auto rounded-full bg-white/[0.03] p-1 hairline">
        {TABS.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className="relative shrink-0 rounded-full px-5 py-2 text-sm text-bone/60">
            {tab === k && <motion.span layoutId="calc-tab" className="absolute inset-0 rounded-full bg-white/10" transition={{ duration: 0.6, ease: EXPO }} />}
            <span className={`relative ${tab === k ? "text-bone" : ""}`}>{l}</span>
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-5 lg:grid-cols-[24rem_1fr]">
        <div className="bezel">
          <div className="bezel-core space-y-7 p-7">
            {tab === "sip" && <Slider label="Monthly investment" value={monthly} set={setMonthly} min={500} max={200000} step={500} fmt={inr} />}
            {tab === "lumpsum" && <Slider label="One-time investment" value={lump} set={setLump} min={10000} max={10000000} step={10000} fmt={inr} />}
            {tab === "goal" && <Slider label="Target amount" value={goal} set={setGoal} min={100000} max={100000000} step={100000} fmt={inr} />}
            {tab === "cagr" && (
              <>
                <Slider label="Initial value" value={start} set={setStart} min={1000} max={10000000} step={1000} fmt={inr} />
                <Slider label="Final value" value={end} set={setEnd} min={1000} max={50000000} step={1000} fmt={inr} />
              </>
            )}
            {tab !== "cagr" && <Slider label="Expected return (p.a.)" value={rate} set={setRate} min={1} max={30} step={0.5} fmt={(n) => `${n}%`} />}
            <Slider label="Time period (years)" value={years} set={setYears} min={1} max={40} step={1} fmt={(n) => `${n} yr`} />
          </div>
        </div>
        <div className="bezel">
          <div className="bezel-core h-full p-7">
            {tab === "sip" && (
              <Result
                items={[["Invested", inr(sip.inv.at(-1)!)], ["Est. returns", inr(sip.val.at(-1)! - sip.inv.at(-1)!), "text-up"], ["Total value", inr(sip.val.at(-1)!), "text-shine"]]}
                invested={sip.inv}
                value={sip.val}
              />
            )}
            {tab === "lumpsum" && (
              <Result
                items={[["Invested", inr(lump)], ["Est. returns", inr(lumpsum.val.at(-1)! - lump), "text-up"], ["Total value", inr(lumpsum.val.at(-1)!)]]}
                invested={lumpsum.inv}
                value={lumpsum.val}
              />
            )}
            {tab === "goal" && (
              <Result items={[["Monthly SIP needed", inr(goalMonthly), "text-up"], ["Total invested", inr(goalMonthly * years * 12)], ["Wealth gained", inr(goal - goalMonthly * years * 12)]]} />
            )}
            {tab === "cagr" && <Result items={[["CAGR", `${cagr.toFixed(2)}%`, cagr >= 0 ? "text-up" : "text-down"], ["Absolute return", `${(((end - start) / start) * 100).toFixed(1)}%`], ["Gain", inr(end - start)]]} />}
            <p className="mt-6 text-xs text-mute">Estimates assume a constant annual return and ignore taxes, fees and inflation. Actual returns will vary.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
