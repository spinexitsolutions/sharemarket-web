const paths: Record<string, React.ReactNode> = {
  spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" />,
  layers: <><path d="M12 3 3 8l9 5 9-5-9-5Z" /><path d="m3 13 9 5 9-5" /><path d="m3 17.5 9 5 9-5" opacity=".5" /></>,
  shield: <><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6L12 3Z" /><path d="m9 12 2 2 4-4" /></>,
  target: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r=".8" /></>,
  brain: <><path d="M9 4.5a3 3 0 0 0-3 3v.3A3 3 0 0 0 4 10.6a3 3 0 0 0 1 4.9A3 3 0 0 0 9 19.5a2.5 2.5 0 0 0 3-1V6a2.5 2.5 0 0 0-3-1.5Z" /><path d="M15 4.5a3 3 0 0 1 3 3v.3a3 3 0 0 1 2 2.8 3 3 0 0 1-1 4.9 3 3 0 0 1-4 4 2.5 2.5 0 0 1-3-1" /></>,
  bell: <><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></>,
  chart: <><path d="M3.5 20.5h17" /><path d="m5 16 4.5-5 3.5 3 6-7" /><path d="M15 7h4v4" /></>,
  bolt: <path d="M13 2.5 4.5 13.5H12l-1 8 8.5-11H12l1-8Z" />,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5Z" /></>,
  wallet: <><rect x="3.5" y="6" width="17" height="13" rx="3" /><path d="M16 12.5h1.5M3.5 9.5h17M6 6l9.5-2.5 1 2.5" /></>,
  arrow: <path d="M7 17 17 7M9 7h8v8" />,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  star: <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8-4.3-4.1 5.9-.9L12 3.5Z" />,
  up: <path d="m6 15 6-6 6 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  trash: <><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" /></>,
  logout: <><path d="M14 4.5h4.5v15H14" /><path d="M10 8l-4 4 4 4M6 12h9" /></>,
  grid: <><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></>,
  doc: <><path d="M6.5 3.5h7l4 4v13h-11z" /><path d="M13.5 3.5v4h4M9 12h6M9 15.5h6" /></>,
  user: <><circle cx="12" cy="8.5" r="4" /><path d="M4.5 20.5c1.3-3.6 4.2-5.5 7.5-5.5s6.2 1.9 7.5 5.5" /></>,
  mail: <><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path d="m4 7 8 6 8-6" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.5M12 18v2.5M3.5 12H6M18 12h2.5M6 6l1.8 1.8M16.2 16.2 18 18M6 18l1.8-1.8M16.2 7.8 18 6" /></>,
  quote: <path d="M9.5 7C6.5 8 5 10.5 5 13.5V17h5v-5H7.5c0-2 1-3.3 2.5-4L9.5 7Zm9 0c-3 1-4.5 3.5-4.5 6.5V17h5v-5h-2.5c0-2 1-3.3 2.5-4l-.5-1Z" />,
  menu: <path d="M4 8h16M4 16h16" />,
  external: <><path d="M14 4.5h5.5V10M19.5 4.5 11 13" /><path d="M17 14v5.5H4.5V7H10" /></>,
};

export function Icon({ name, className = "h-5 w-5", strokeWidth = 1.25 }: { name: string; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {paths[name] ?? paths.spark}
    </svg>
  );
}
