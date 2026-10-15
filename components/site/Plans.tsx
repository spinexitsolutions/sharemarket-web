"use client";

import { motion } from "framer-motion";
import type { Plan } from "@/lib/types";
import { Icon } from "../ui/Icon";
import { PillButton } from "../ui/PillButton";
import { EXPO } from "../ui/motion";
import { SectionHeading } from "./SectionHeading";

export function Plans({ plans }: { plans: Plan[] }) {
  return (
    <section id="plans" className="scroll-mt-24 px-4 py-28 md:px-8 md:py-40">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow="Pricing" title="Simple plans." accent="Serious returns." align="center" description="Start free. Upgrade when the insights have paid for themselves." />
        <div className="mt-16 grid grid-cols-1 gap-5 md:mt-24 md:grid-cols-3 md:items-center">
          {plans.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 70, filter: "blur(14px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 1.1, delay: i * 0.12, ease: EXPO }}
              className={`bezel ${p.highlighted ? "relative md:scale-[1.04] bg-gradient-to-b from-up/30 via-white/[0.04] to-glow/20" : ""}`}
            >
              <div className="bezel-core relative flex h-full flex-col overflow-hidden p-8">
                {p.highlighted && (
                  <>
                    <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-up/20 blur-3xl" />
                    <span className="absolute right-6 top-6 rounded-full bg-up/15 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-up">Most popular</span>
                  </>
                )}
                <p className="text-sm text-bone/70">{p.name}</p>
                <p className="mt-6 flex items-baseline gap-1">
                  <span className="text-5xl font-medium tracking-[-0.04em]">{p.price === 0 ? "Free" : `₹${p.price.toLocaleString("en-IN")}`}</span>
                  {p.price > 0 && <span className="text-sm text-mute">/{p.period}</span>}
                </p>
                <p className="mt-3 text-sm text-bone/55">{p.description}</p>
                <div className="my-8 h-px bg-white/[0.07]" />
                <ul className="space-y-3.5 text-sm">
                  {p.features
                    .split("\n")
                    .filter(Boolean)
                    .map((f) => (
                      <li key={f} className="flex items-start gap-3 text-bone/80">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-up/10 text-up">
                          <Icon name="check" className="h-3 w-3" strokeWidth={2} />
                        </span>
                        {f}
                      </li>
                    ))}
                </ul>
                <div className="mt-10">
                  <PillButton href={`/checkout/${p.id}`} variant={p.highlighted ? "primary" : "ghost"}>
                    {p.ctaLabel}
                  </PillButton>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
