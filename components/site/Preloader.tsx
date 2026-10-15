"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { EXPO } from "../ui/motion";

export function Preloader({ name }: { name: string }) {
  const [show, setShow] = useState(true);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (sessionStorageGet("preloaded")) {
      setShow(false);
      return;
    }
    const start = performance.now();
    let raf = requestAnimationFrame(function loop(now) {
      const p = Math.min(1, (now - start) / 1400);
      setCount(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) raf = requestAnimationFrame(loop);
      else {
        setTimeout(() => setShow(false), 250);
        sessionStorageSet("preloaded");
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="preloader fixed inset-0 z-[70] flex flex-col justify-between bg-ink p-6 md:p-10"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          transition={{ duration: 1, ease: EXPO }}
        >
          <div className="flex justify-between text-[11px] uppercase tracking-[0.25em] text-mute">
            <span>{name}</span>
            <span>Markets loading</span>
          </div>
          <div className="flex items-end justify-between">
            <motion.span
              initial={{ opacity: 0, filter: "blur(16px)", y: 30 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              transition={{ duration: 1, ease: EXPO }}
              className="font-serif text-5xl italic text-bone/80 md:text-7xl"
            >
              Patience compounds.
            </motion.span>
            <span className="font-mono text-6xl tabular-nums text-bone md:text-[9rem] md:leading-none">{count}</span>
          </div>
          <div className="h-px w-full overflow-hidden bg-white/10">
            <div className="h-full origin-left bg-up" style={{ transform: `scaleX(${count / 100})` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function sessionStorageGet(k: string) {
  try {
    return sessionStorage.getItem(k);
  } catch {
    return null;
  }
}
function sessionStorageSet(k: string) {
  try {
    sessionStorage.setItem(k, "1");
  } catch {}
}
