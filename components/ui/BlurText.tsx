"use client";

import { motion } from "framer-motion";
import { EXPO } from "./motion";

/** Word-by-word blur + rise reveal. */
export function BlurText({
  text,
  className,
  wordClassName,
  delay = 0,
  stagger = 0.06,
  inView = true,
}: {
  text: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  inView?: boolean;
}) {
  const words = text.split(" ");
  const anim = { opacity: 1, y: 0, filter: "blur(0px)" };
  return (
    <span className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom" aria-hidden>
          <motion.span
            className={`inline-block will-change-transform ${wordClassName ?? ""}`}
            initial={{ opacity: 0, y: "60%", filter: "blur(14px)" }}
            {...(inView ? { whileInView: anim, viewport: { once: true, margin: "0px 0px -8% 0px" } } : { animate: anim })}
            transition={{ duration: 1.2, delay: delay + i * stagger, ease: EXPO }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
