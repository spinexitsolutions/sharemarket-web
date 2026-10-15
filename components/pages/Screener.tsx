"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useState } from "react";
import { formatPct, formatPrice } from "@/lib/format";
import { Sparkline } from "../ui/Sparkline";
import { EXPO } from "../ui/motion";
import { useQuotes } from "../site/QuotesProvider";

export interface ScreenerMeta { symbol: string; marketCap: number; pe: number; divYield: number; roe: number }

const PRESETS = [
  { label: "All stocks", f: {} },
  { label: "Value (P/E < 25)", f: { peMax: 25 } },
  { label: "High ROE (> 18%)", f: { roeMin: 18 } },
  { label: "Dividend (> 1.5%)", f: { divMin: 1.5 } },
  { label: "Today's gainers", f: { changeMin: 0.01 } },
  { label: "Large caps", f: { capMin: 200000 } },
];

type SortKey = "symbol" | "price" | "changePct" | "marketCap" | "pe" | "roe" | "divYield";

export function Screener({ meta }: { meta: ScreenerMeta[] }) {
  const { quotes } = useQuotes();
  const sectors = useMemo(() => [...new Set(quotes.filter((q) => q.kind === "stock").map((q) => q.sector))].sort(), [quotes]);
  const [sector, setSector] = useState("All");
  const [peMax, setPeMax] = useState("");
  const [roeMin, setRoeMin] = useState("");
  const [divMin, setDivMin] = useState("");
  const [capMin, setCapMin] = useState("");
  const [changeMin, setChangeMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "marketCap", dir: -1 });
  const [preset, setPreset] = useState(0);

  const rows = useMemo(() => {
    const m = new Map(meta.map((x) => [x.symbol, x]));
    const n = (v: string) => (v === "" ? null : Number(v));
    return quotes
      .filter((q) => q.kind === "stock")
      .map((q) => ({ ...q, ...(m.get(q.symbol) ?? { marketCap: 0, pe: 0, divYield: 0, roe: 0 }) }))
      .filter((r) => sector === "All" || r.sector === sector)
      .filter((r) => n(peMax) === null || r.pe <= n(peMax)!)
      .filter((r) => n(roeMin) === null || r.roe >= n(roeMin)!)
      .filter((r) => n(divMin) === null || r.divYield >= n(divMin)!)
      .filter((r) => n(capMin) === null || r.marketCap >= n(capMin)!)
      .filter((r) => n(changeMin) === null || r.changePct >= n(changeMin)!)
      .filter((r) => n(priceMax) === null || r.price <= n(priceMax)!)
      .sort((a, b) => {
        const x = a[sort.key];
        const y = b[sort.key];
        return (typeof x === "string" ? x.localeCompare(String(y)) : (x as number) - (y as number)) * sort.dir;
      });
  }, [quotes, meta, sector, peMax, roeMin, divMin, capMin, changeMin, priceMax, sort]);

  function applyPreset(i: number) {
    setPreset(i);
    const f = PRESETS[i].f as Record<string, number>;
    setPeMax(f.peMax?.toString() ?? "");
    setRoeMin(f.roeMin?.toString() ?? "");
    setDivMin(f.divMin?.toString() ?? "");
    setCapMin(f.capMin?.toString() ?? "");
    setChangeMin(f.changeMin?.toString() ?? "");
    setPriceMax("");
    setSector("All");
  }

  const th = (key: SortKey, label: string, right = true) => (
    <th className={`cursor-pointer select-none pb-3 font-normal hover:text-bone ${right ? "text-right" : "text-left"}`} onClick={() => setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : -1 }))}>
      {label} {sort.key === key ? (sort.dir === 1 ? "↑" : "↓") : ""}
    </th>
  );

  const Filter = ({ label, value, set, placeholder }: { label: string; value: string; set: (v: string) => void; placeholder: string }) => (
    <label className="block">
      <span className="mb-1.5 block text-xs text-bone/60">{label}</span>
      <input className="field" type="number" value={value} onChange={(e) => set(e.target.value)} placeholder={placeholder} />
    </label>
  );

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex gap-2 overflow-x-auto pb-2">
        {PRESETS.map((p, i) => (
          <button key={p.label} onClick={() => applyPreset(i)} className={`shrink-0 rounded-full px-4 py-2 text-sm transition-colors duration-500 ${preset === i ? "bg-bone text-ink" : "bg-white/[0.04] text-bone/70 hairline hover:bg-white/[0.08]"}`}>
            {p.label}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-[18rem_1fr]">
        <div className="bezel self-start">
          <div className="bezel-core space-y-4 p-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-mute">Filters</p>
            <label className="block">
              <span className="mb-1.5 block text-xs text-bone/60">Sector</span>
              <select className="field" value={sector} onChange={(e) => setSector(e.target.value)}>
                <option>All</option>
                {sectors.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            {Filter({ label: "Max P/E", value: peMax, set: setPeMax, placeholder: "e.g. 30" })}
            {Filter({ label: "Min ROE %", value: roeMin, set: setRoeMin, placeholder: "e.g. 15" })}
            {Filter({ label: "Min dividend yield %", value: divMin, set: setDivMin, placeholder: "e.g. 1" })}
            {Filter({ label: "Min market cap (₹ Cr)", value: capMin, set: setCapMin, placeholder: "e.g. 50000" })}
            {Filter({ label: "Min change today %", value: changeMin, set: setChangeMin, placeholder: "e.g. 0" })}
            {Filter({ label: "Max price ₹", value: priceMax, set: setPriceMax, placeholder: "e.g. 2000" })}
            <button onClick={() => applyPreset(0)} className="w-full rounded-full bg-white/[0.05] py-2 text-sm text-bone/70 hover:text-bone">Clear filters</button>
          </div>
        </div>
        <div className="bezel">
          <div className="bezel-core overflow-x-auto p-6">
            <p className="mb-4 text-sm text-mute"><span className="text-bone">{rows.length}</span> stocks match</p>
            <table className="w-full min-w-[46rem] text-sm">
              <thead className="text-[11px] uppercase tracking-[0.15em] text-mute">
                <tr>
                  {th("symbol", "Stock", false)}
                  {th("price", "Price")}
                  {th("changePct", "Change")}
                  {th("marketCap", "M.Cap (Cr)")}
                  {th("pe", "P/E")}
                  {th("roe", "ROE")}
                  {th("divYield", "Div %")}
                  <th className="pb-3 text-right font-normal">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                <AnimatePresence initial={false}>
                  {rows.map((r) => (
                    <motion.tr key={r.symbol} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EXPO }} className="hover:bg-white/[0.02]">
                      <td className="py-3">
                        <Link href={`/stocks/${encodeURIComponent(r.symbol)}`} className="hover:text-up">
                          <span className="font-medium">{r.symbol}</span>
                          <span className="block text-xs text-mute">{r.sector}</span>
                        </Link>
                      </td>
                      <td className="py-3 text-right font-mono">₹{formatPrice(r.price)}</td>
                      <td className={`py-3 text-right ${r.changePct >= 0 ? "text-up" : "text-down"}`}>{formatPct(r.changePct)}</td>
                      <td className="py-3 text-right font-mono">{r.marketCap.toLocaleString("en-IN")}</td>
                      <td className="py-3 text-right font-mono">{r.pe.toFixed(1)}</td>
                      <td className="py-3 text-right font-mono">{r.roe.toFixed(1)}%</td>
                      <td className="py-3 text-right font-mono">{r.divYield.toFixed(2)}</td>
                      <td className="py-3"><Sparkline data={r.spark} up={r.changePct >= 0} className="ml-auto h-8 w-24" fill={false} /></td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
            {!rows.length && <p className="py-12 text-center text-sm text-mute">No stocks match these filters.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
