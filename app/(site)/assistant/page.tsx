import { Suspense } from "react";
import { PageHero } from "@/components/site/PageHero";
import { Assistant } from "@/components/pages/Assistant";

export const metadata = { title: "AI research assistant" };

export default function AssistantPage() {
  return (
    <>
      <PageHero eyebrow="AI copilot" title="Your research" accent="copilot." description="Plain-language answers about companies, IPOs and investing concepts — grounded in today's prices." glow="glow" />
      <section className="px-4 pb-28 md:px-8">
        <Suspense>
          <Assistant />
        </Suspense>
      </section>
    </>
  );
}
