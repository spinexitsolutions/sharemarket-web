import { PillButton } from "@/components/ui/PillButton";

export default function NotFound() {
  return (
    <section className="flex min-h-[80dvh] flex-col items-center justify-center px-4 text-center">
      <p className="font-serif text-[9rem] italic leading-none text-accent">404</p>
      <p className="mt-4 text-bone/60">This page went the way of a bad IPO.</p>
      <div className="mt-8">
        <PillButton href="/">Back home</PillButton>
      </div>
    </section>
  );
}
