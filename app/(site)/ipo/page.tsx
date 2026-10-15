import { getContent } from "@/lib/store";
import { PageHero } from "@/components/site/PageHero";
import { IpoList } from "@/components/pages/IpoList";

export const metadata = { title: "IPOs" };
export const dynamic = "force-dynamic";

export default async function IpoPage() {
  const { ipos } = await getContent();
  return (
    <>
      <PageHero eyebrow="IPO centre" title="New listings," accent="decoded." description="Price bands, lot sizes, subscription and grey-market premium for every mainboard IPO." glow="glow" />
      <section className="px-4 pb-28 md:px-8">
        <IpoList ipos={ipos} />
      </section>
    </>
  );
}
