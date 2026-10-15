"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useState } from "react";
import { EXPO } from "../ui/motion";
import { Icon } from "../ui/Icon";
import { useUser } from "./UserProvider";

const LINKS = [
  { label: "Markets", href: "/markets" },
  { label: "Screener", href: "/screener" },
  { label: "IPO", href: "/ipo" },
  { label: "News", href: "/news" },
  { label: "Tools", href: "/tools" },
  { label: "AI", href: "/assistant" },
];

export function Nav({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  const { user } = useUser();
  const path = usePathname();
  const unread = user?.notifications.filter((n) => !n.read).length ?? 0;

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 240 && !open);
    setScrolled(y > 20);
  });

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  useEffect(() => setOpen(false), [path]);

  const mobileLinks = [...LINKS, { label: "Insights", href: "/blog" }, user ? { label: "My account", href: "/account" } : { label: "Log in", href: "/login" }];

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-40 flex justify-center px-4 pt-4 md:pt-6"
        animate={{ y: hidden ? -120 : 0 }}
        transition={{ duration: 0.7, ease: EXPO }}
      >
        <motion.nav
          initial={{ opacity: 0, y: -30, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.2, delay: 0.2, ease: EXPO }}
          className={`flex w-full max-w-5xl items-center justify-between gap-4 rounded-full py-2 pl-5 pr-2 backdrop-blur-2xl transition-colors duration-700 ${
            scrolled ? "bg-ink/70 hairline" : "bg-white/[0.03] hairline"
          }`}
        >
          <Link href="/" className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
            <span className="relative flex h-2 w-2">
              <span className="absolute inset-0 animate-pulse-dot rounded-full bg-up" />
              <span className="relative h-2 w-2 rounded-full bg-up" />
            </span>
            {name}
          </Link>
          <ul className="hidden items-center gap-0.5 lg:flex">
            {LINKS.map((l) => {
              const active = path === l.href || path.startsWith(l.href + "/");
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className={`relative rounded-full px-3.5 py-2 text-[13px] transition-colors duration-500 hover:text-bone ${active ? "text-bone" : "text-bone/60"}`}
                  >
                    {active && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-full bg-white/[0.07]" transition={{ duration: 0.6, ease: EXPO }} />}
                    <span className="relative">{l.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link href="/account?tab=notifications" aria-label="Notifications" className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-bone/80 hover:text-bone">
                  <Icon name="bell" className="h-4 w-4" />
                  {unread > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-up px-1 text-[10px] font-semibold text-ink">{unread}</span>
                  )}
                </Link>
                <Link href="/account" className="hidden items-center gap-2 rounded-full bg-white/[0.06] py-1 pl-1 pr-3.5 text-[13px] sm:flex">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-up to-glow text-[11px] font-semibold text-ink">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                  {user.name.split(" ")[0]}
                </Link>
              </>
            ) : (
              <>
                <Link href="/login" className="hidden rounded-full px-3 py-2 text-[13px] text-bone/70 hover:text-bone sm:block">
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="group hidden items-center gap-2 rounded-full bg-bone py-1.5 pl-4 pr-1.5 text-[13px] font-medium text-ink transition-transform duration-500 active:scale-[0.97] sm:inline-flex"
                >
                  Get started
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-bone transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-[1px]">
                    <Icon name="arrow" className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </span>
                </Link>
              </>
            )}
            <button
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] lg:hidden"
            >
              <span className={`absolute h-px w-4 bg-bone transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${open ? "rotate-45" : "-translate-y-[3px]"}`} />
              <span className={`absolute h-px w-4 bg-bone transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${open ? "-rotate-45" : "translate-y-[3px]"}`} />
            </button>
          </div>
        </motion.nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-30 flex flex-col justify-end overflow-y-auto bg-ink/85 px-6 pb-12 pt-28 backdrop-blur-3xl lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.4, delay: 0.2 } }}
            transition={{ duration: 0.5, ease: EXPO }}
          >
            <ul className="space-y-1">
              {mobileLinks.map((l, i) => (
                <li key={l.href + l.label} className="overflow-hidden">
                  <motion.div
                    initial={{ y: "110%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: "110%", opacity: 0, transition: { duration: 0.35, delay: i * 0.03 } }}
                    transition={{ duration: 0.9, delay: 0.1 + i * 0.05, ease: EXPO }}
                  >
                    <Link href={l.href} onClick={() => setOpen(false)} className="flex items-baseline gap-4 text-4xl font-medium tracking-tight">
                      <span className="font-mono text-xs text-mute">{String(i + 1).padStart(2, "0")}</span>
                      {l.label}
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
