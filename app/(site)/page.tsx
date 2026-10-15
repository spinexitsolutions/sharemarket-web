import { getContent } from "@/lib/store";
import type { SectionId } from "@/lib/types";
import { Cta } from "@/components/site/Cta";
import { Faq } from "@/components/site/Faq";
import { Features } from "@/components/site/Features";
import { Hero } from "@/components/site/Hero";
import { Insights } from "@/components/site/Insights";
import { Manifesto } from "@/components/site/Manifesto";
import { Markets } from "@/components/site/Markets";
import { Plans } from "@/components/site/Plans";
import { Stats } from "@/components/site/Stats";
import { Steps } from "@/components/site/Steps";
import { Testimonials } from "@/components/site/Testimonials";
import { Ticker } from "@/components/site/Ticker";
import { IpoSpotlight } from "@/components/site/IpoSpotlight";
import { ToolsTeaser } from "@/components/site/ToolsTeaser";

export const dynamic = "force-dynamic";

export default async function Home() {
  const c = await getContent();

  const render: Record<SectionId, () => React.ReactNode> = {
    ticker: () => <Ticker />,
    stats: () => <Stats stats={c.stats} />,
    manifesto: () => <Manifesto data={c.manifesto} />,
    features: () => <Features features={c.features} />,
    markets: () => <Markets />,
    steps: () => <Steps steps={c.steps} />,
    testimonials: () => <Testimonials items={c.testimonials} />,
    plans: () => <Plans plans={c.plans} />,
    insights: () => <Insights posts={c.posts} />,
    faq: () => <Faq faqs={c.faqs} email={c.settings.email} />,
    cta: () => <Cta data={c.cta} />,
    ipo: () => <IpoSpotlight ipos={c.ipos} />,
    tools: () => <ToolsTeaser />,
  };

  return (
    <>
      <Hero hero={c.hero} />
      {c.settings.sections
        .filter((s) => s.enabled && render[s.id])
        .map((s) => (
          <div key={s.id}>{render[s.id]()}</div>
        ))}
    </>
  );
}
