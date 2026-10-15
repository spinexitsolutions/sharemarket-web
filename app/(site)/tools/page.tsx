import { PageHero } from "@/components/site/PageHero";
import { Calculators } from "@/components/pages/Calculators";

export const metadata = { title: "Investment calculators" };

export default function ToolsPage() {
  return (
    <>
      <PageHero eyebrow="Calculators" title="Plan your" accent="compounding." description="SIP, lumpsum, goal and CAGR calculators. Drag the sliders and watch your money grow." glow="glow" />
      <section className="px-4 pb-28 md:px-8">
        <Calculators />
      </section>
    </>
  );
}
