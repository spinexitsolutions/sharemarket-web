"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { Faq as FaqItem } from "@/lib/types";
import { Icon } from "../ui/Icon";
import { Reveal } from "../ui/Reveal";
import { EXPO } from "../ui/motion";
import { SectionHeading } from "./SectionHeading";

export function Faq({ faqs, email }: { faqs: FaqItem[]; email: string }) {
  const [open, setOpen] = useState<string | null>(faqs[0]?.id ?? null);
  return (
    <section id="faq" className="scroll-mt-24 px-4 py-28 md:px-8 md:py-40">
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading eyebrow="FAQ" title="Questions," accent="answered." description="Can't find what you're looking for? Our team replies within a few hours." />
          <Reveal delay={0.3} y={20}>
            <a href={`mailto:${email}`} className="mt-8 inline-flex items-center gap-2 text-sm text-up underline-offset-4 hover:underline">
              {email} <Icon name="arrow" className="h-4 w-4" />
            </a>
          </Reveal>
        </div>
        <div className="space-y-3 lg:col-span-7">
          {faqs.map((f, i) => {
            const isOpen = open === f.id;
            return (
              <Reveal key={f.id} delay={i * 0.06} y={30}>
                <div className={`rounded-[1.6rem] transition-colors duration-700 hairline ${isOpen ? "bg-white/[0.04]" : "bg-white/[0.015]"}`}>
                  <button onClick={() => setOpen(isOpen ? null : f.id)} className="flex w-full items-center justify-between gap-6 p-6 text-left md:p-7" aria-expanded={isOpen}>
                    <span className="text-lg font-medium tracking-tight">{f.question}</span>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                        isOpen ? "rotate-45 bg-up text-ink" : "bg-white/[0.06]"
                      }`}
                    >
                      <Icon name="plus" className="h-4 w-4" strokeWidth={1.6} />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0, filter: "blur(6px)" }}
                        animate={{ height: "auto", opacity: 1, filter: "blur(0px)" }}
                        exit={{ height: 0, opacity: 0, filter: "blur(6px)" }}
                        transition={{ duration: 0.7, ease: EXPO }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-2xl px-6 pb-7 leading-relaxed text-bone/60 md:px-7">{f.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
