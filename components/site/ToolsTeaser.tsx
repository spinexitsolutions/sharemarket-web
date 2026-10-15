"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Icon } from "../ui/Icon";
import { EXPO } from "../ui/motion";
import { SectionHeading } from "./SectionHeading";

const TILES = [
  { href: "/screener", icon: "layers", title: "Stock screener", text: "Filter by P/E, ROE, dividend and momentum.", span: "md:col-span-2" },
  { href: "/tools", icon: "chart", title: "SIP & goal calculators", text: "See exactly how your money compounds.", span: "" },
  { href: "/assistant", icon: "brain", title: "AI research copilot", text: "Ask anything in English, Hindi or Hinglish.", span: "" },
  { href: "/signup", icon: "wallet", title: "Paper trading", text: "₹10 lakh of virtual cash. Real prices. Zero risk.", span: "md:col-span-2" },
];

export function ToolsTeaser() {
  return (
    <section className="px-4 py-28 md:px-8 md:py-40">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow="Toolkit" title="Everything to research," accent="in one place." />
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {TILES.map((t, i) => (
            <motion.div
              key={t.href}
              className={t.span}
              initial={{ opacity: 0, y: 50, filter: "blur(12px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 1, delay: i * 0.08, ease: EXPO }}
            >
              <Link href={t.href} className="bezel group block h-full">
                <div className="bezel-core relative flex h-full min-h-[14rem] flex-col justify-between overflow-hidden p-7">
                  <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-up/0 blur-3xl transition-colors duration-700 group-hover:bg-up/15" />
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[0.04] text-up hairline transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-rotate-6 group-hover:scale-110">
                    <Icon name={t.icon} />
                  </span>
                  <div>
                    <h3 className="text-2xl font-medium tracking-tight">{t.title}</h3>
                    <p className="mt-2 text-sm text-bone/55">{t.text}</p>
                  </div>
                  <span className="absolute bottom-7 right-7 flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.05] transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:bg-bone group-hover:text-ink">
                    <Icon name="arrow" className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
