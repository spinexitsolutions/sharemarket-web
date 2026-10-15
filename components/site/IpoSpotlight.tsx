import type { Ipo } from "@/lib/types";
import { IpoCard } from "../pages/IpoList";
import { PillButton } from "../ui/PillButton";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "./SectionHeading";

export function IpoSpotlight({ ipos }: { ipos: Ipo[] }) {
  const list = [...ipos].sort((a, b) => ["open", "upcoming", "closed", "listed"].indexOf(a.status) - ["open", "upcoming", "closed", "listed"].indexOf(b.status)).slice(0, 3);
  if (!list.length) return null;
  return (
    <section className="px-4 py-28 md:px-8 md:py-40">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading eyebrow="IPO centre" title="Fresh listings," accent="decoded." description="Price bands, lot sizes, subscription and GMP — at a glance." />
          <Reveal y={20}>
            <PillButton href="/ipo" variant="ghost">All IPOs</PillButton>
          </Reveal>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {list.map((ipo, i) => <IpoCard key={ipo.id} ipo={ipo} i={i} />)}
        </div>
      </div>
    </section>
  );
}
