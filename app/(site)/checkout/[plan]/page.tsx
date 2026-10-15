import { notFound } from "next/navigation";
import { getContent } from "@/lib/store";
import { integrationStatus } from "@/lib/integrations";
import { PageHero } from "@/components/site/PageHero";
import { Checkout } from "@/components/pages/Checkout";

export const metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CheckoutPage({ params }: { params: Promise<{ plan: string }> }) {
  const { plan: id } = await params;
  const [{ plans, settings }, status] = await Promise.all([getContent(), integrationStatus()]);
  const plan = plans.find((p) => p.id === id);
  if (!plan) notFound();
  return (
    <>
      <PageHero eyebrow="Checkout" title="One step to" accent="clarity." />
      <section className="px-4 pb-28 md:px-8">
        <Checkout plan={plan} siteName={settings.siteName} razorpayLive={status.razorpay} />
      </section>
    </>
  );
}
