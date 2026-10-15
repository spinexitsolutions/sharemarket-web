"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Icon } from "../ui/Icon";
import { EXPO } from "../ui/motion";

export function DemoBanner({ text }: { text: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      if (sessionStorage.getItem("demo-banner") !== text) {
        const t = setTimeout(() => setShow(true), 2500);
        return () => clearTimeout(t);
      }
    } catch {
      setShow(true);
    }
  }, [text]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: 30 }}
          transition={{ duration: 0.8, ease: EXPO }}
          className="fixed bottom-4 left-4 right-4 z-40 flex items-center gap-3 rounded-2xl bg-ink-3/90 p-3 pl-4 text-xs text-bone/80 backdrop-blur-xl hairline sm:right-auto sm:max-w-sm"
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ffd27a]" />
          <span className="flex-1">{text}</span>
          <button
            aria-label="Dismiss"
            onClick={() => {
              setShow(false);
              try {
                sessionStorage.setItem("demo-banner", text);
              } catch {}
            }}
            className="rounded-full p-1.5 text-mute hover:bg-white/10 hover:text-bone"
          >
            <Icon name="x" className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
