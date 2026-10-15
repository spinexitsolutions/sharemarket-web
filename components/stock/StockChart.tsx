"use client";

import { AreaSeries, CandlestickSeries, ColorType, createChart, HistogramSeries, type IChartApi, type ISeriesApi, type UTCTimestamp } from "lightweight-charts";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { Candle, Range } from "@/lib/types";
import { EXPO } from "../ui/motion";
import { useQuotes } from "../site/QuotesProvider";

const RANGES: Range[] = ["1D", "1W", "1M", "6M", "1Y", "5Y"];
const IST = 19800; // the chart renders UTC; shift so the axis reads Indian time

export function StockChart({ symbol }: { symbol: string }) {
  const el = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const mainRef = useRef<ISeriesApi<"Candlestick"> | ISeriesApi<"Area"> | null>(null);
  const lastRef = useRef<Candle | null>(null);
  const [range, setRange] = useState<Range>("1M");
  const [style, setStyle] = useState<"candles" | "area">("candles");
  const [source, setSource] = useState<"live" | "simulated">("simulated");
  const [loading, setLoading] = useState(true);
  const [hover, setHover] = useState<{ o: number; h: number; l: number; c: number } | null>(null);
  const { quotes } = useQuotes();
  const quote = quotes.find((q) => q.symbol === symbol);

  useEffect(() => {
    if (!el.current) return;
    let cancelled = false;
    const chart = createChart(el.current, {
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: "transparent" }, textColor: "#8a8a8f", fontFamily: "var(--font-geist-mono), monospace", fontSize: 11, attributionLogo: false },
      grid: { vertLines: { color: "rgba(255,255,255,0.03)" }, horzLines: { color: "rgba(255,255,255,0.04)" } },
      rightPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false, timeVisible: range === "1D" || range === "1W", secondsVisible: false },
      crosshair: { vertLine: { color: "rgba(255,255,255,0.2)", labelBackgroundColor: "#1a1a1d" }, horzLine: { color: "rgba(255,255,255,0.2)", labelBackgroundColor: "#1a1a1d" } },
    });
    chartRef.current = chart;
    setLoading(true);

    fetch(`/api/candles?symbol=${encodeURIComponent(symbol)}&range=${range}`)
      .then((r) => r.json())
      .then(({ candles, source }: { candles: Candle[]; source: "live" | "simulated" }) => {
        if (cancelled || !candles?.length) return;
        setSource(source);
        const data = candles.map((c) => ({ ...c, time: (c.time + IST) as UTCTimestamp }));
        const up = data[data.length - 1].close >= data[0].open;
        let main: ISeriesApi<"Candlestick"> | ISeriesApi<"Area">;
        if (style === "candles") {
          main = chart.addSeries(CandlestickSeries, {
            upColor: "#3ee6a0",
            downColor: "#ff6b81",
            borderVisible: false,
            wickUpColor: "rgba(62,230,160,0.7)",
            wickDownColor: "rgba(255,107,129,0.7)",
          });
          main.setData(data);
        } else {
          const color = up ? "62,230,160" : "255,107,129";
          main = chart.addSeries(AreaSeries, { lineColor: `rgb(${color})`, topColor: `rgba(${color},0.25)`, bottomColor: `rgba(${color},0)`, lineWidth: 2 });
          main.setData(data.map((d) => ({ time: d.time, value: d.close })));
        }
        mainRef.current = main;
        lastRef.current = { ...candles[candles.length - 1], time: data[data.length - 1].time };
        const vol = chart.addSeries(HistogramSeries, { priceFormat: { type: "volume" }, priceScaleId: "vol", lastValueVisible: false, priceLineVisible: false });
        vol.priceScale().applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
        vol.setData(data.map((d) => ({ time: d.time, value: d.volume, color: d.close >= d.open ? "rgba(62,230,160,0.25)" : "rgba(255,107,129,0.25)" })));
        chart.timeScale().fitContent();
        chart.subscribeCrosshairMove((p) => {
          const v = p.seriesData.get(main) as { open?: number; high?: number; low?: number; close?: number; value?: number } | undefined;
          if (!v) return setHover(null);
          setHover({ o: v.open ?? v.value!, h: v.high ?? v.value!, l: v.low ?? v.value!, c: v.close ?? v.value! });
        });
        setLoading(false);
      })
      .catch(() => setLoading(false));

    return () => {
      cancelled = true;
      chart.remove();
      chartRef.current = null;
      mainRef.current = null;
    };
  }, [symbol, range, style]);

  // Stream the live price into the last candle.
  useEffect(() => {
    const last = lastRef.current;
    const main = mainRef.current;
    if (!quote || !last || !main) return;
    last.close = quote.price;
    last.high = Math.max(last.high, quote.price);
    last.low = Math.min(last.low, quote.price);
    try {
      if (style === "candles") (main as ISeriesApi<"Candlestick">).update({ ...last, time: last.time as UTCTimestamp });
      else (main as ISeriesApi<"Area">).update({ time: last.time as UTCTimestamp, value: last.close });
    } catch {}
  }, [quote?.price]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="bezel">
      <div className="bezel-core p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1 rounded-full bg-white/[0.03] p-1 hairline">
            {RANGES.map((r) => (
              <button key={r} onClick={() => setRange(r)} className="relative rounded-full px-3 py-1.5 text-xs text-bone/60">
                {range === r && <motion.span layoutId="chart-range" className="absolute inset-0 rounded-full bg-white/10" transition={{ duration: 0.5, ease: EXPO }} />}
                <span className={`relative ${range === r ? "text-bone" : ""}`}>{r}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] ${source === "live" ? "bg-up/10 text-up" : "bg-white/[0.05] text-mute"}`}>
              {source === "live" ? "Live data" : "Simulated"}
            </span>
            <div className="flex gap-1 rounded-full bg-white/[0.03] p-1 hairline">
              {(["candles", "area"] as const).map((s) => (
                <button key={s} onClick={() => setStyle(s)} className={`rounded-full px-3 py-1.5 text-xs capitalize ${style === s ? "bg-white/10 text-bone" : "text-bone/60"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-3 h-5 font-mono text-[11px] text-mute">
          {hover && (
            <span>
              O <span className="text-bone/80">{hover.o.toFixed(2)}</span> H <span className="text-bone/80">{hover.h.toFixed(2)}</span> L{" "}
              <span className="text-bone/80">{hover.l.toFixed(2)}</span> C <span className="text-bone/80">{hover.c.toFixed(2)}</span>
            </span>
          )}
        </div>
        <div className="relative h-[340px] md:h-[440px]">
          <div ref={el} className="absolute inset-0" />
          {loading && <div className="absolute inset-0 animate-pulse rounded-2xl bg-white/[0.02]" />}
        </div>
      </div>
    </div>
  );
}
