"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import type { Settings } from "@/lib/types";

export function Footer({ settings, pages }: { settings: Settings; pages: { slug: string; title: string }[] }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["60%", "0%"]);
  const opacity = useTransform(scrollYProgress, [0, 1], [0.2, 1]);

  const socials = [
    ["X", settings.twitter],
    ["Instagram", settings.instagram],
    ["LinkedIn", settings.linkedin],
    ["YouTube", settings.youtube],
  ].filter(([, href]) => href);

  return (
    <footer ref={ref} className="relative overflow-hidden border-t border-white/[0.06] px-4 pt-20 md:px-8 md:pt-28">
      <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="text-2xl font-medium tracking-tight">{settings.siteName}</p>
          <p className="mt-3 max-w-sm text-sm text-bone/55">{settings.tagline}</p>
          <p className="mt-8 max-w-md text-xs leading-relaxed text-mute">{settings.disclaimer}</p>
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm md:col-span-7 md:grid-cols-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-mute">Product</p>
            <ul className="mt-4 space-y-3 text-bone/70">
              {[
                ["Live markets", "/markets"],
                ["Screener", "/screener"],
                ["IPOs", "/ipo"],
                ["Calculators", "/tools"],
                ["AI assistant", "/assistant"],
                ["Pricing", "/#plans"],
                ["Insights", "/blog"],
                ["News", "/news"],
              ].map(([l, h]) => (
                <li key={h}>
                  <Link className="hover:text-bone" href={h}>{l}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-mute">Company</p>
            <ul className="mb-8 mt-4 space-y-3 text-bone/70">
              <li><Link className="hover:text-bone" href="/contact">Contact</Link></li>
              {pages.map((p) => (
                <li key={p.slug}>
                  <Link className="hover:text-bone" href={`/p/${p.slug}`}>{p.title}</Link>
                </li>
              ))}
            </ul>
            <p className="text-[11px] uppercase tracking-[0.2em] text-mute">Social</p>
            <ul className="mt-4 space-y-3 text-bone/70">
              {socials.map(([label, href]) => (
                <li key={label}>
                  <a className="hover:text-bone" href={href} target="_blank" rel="noreferrer">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-2 md:col-span-1">
            <p className="text-[11px] uppercase tracking-[0.2em] text-mute">Contact</p>
            <ul className="mt-4 space-y-3 text-bone/70">
              <li><a className="hover:text-bone" href={`mailto:${settings.email}`}>{settings.email}</a></li>
              <li><a className="hover:text-bone" href={`tel:${settings.phone.replace(/\s/g, "")}`}>{settings.phone}</a></li>
              <li className="text-bone/50">{settings.address}</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-16 flex max-w-7xl flex-col justify-between gap-2 border-t border-white/[0.06] py-6 text-xs text-mute md:flex-row">
        <span>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</span>
        <Link href="/admin" className="hover:text-bone">Admin</Link>
      </div>
      <div className="pointer-events-none select-none overflow-hidden">
        <motion.p
          style={{ y, opacity }}
          className="text-center font-medium leading-[0.78] tracking-[-0.07em] text-shine text-[24vw]"
        >
          {settings.siteName.toLowerCase()}
        </motion.p>
      </div>
    </footer>
  );
}
