import { getContent } from "@/lib/store";
import { PageHero } from "@/components/site/PageHero";
import { ContactForm } from "@/components/pages/ContactForm";
import { Icon } from "@/components/ui/Icon";

export const metadata = { title: "Contact" };

export default async function ContactPage() {
  const { settings } = await getContent();
  return (
    <>
      <PageHero eyebrow="Contact" title="Let's" accent="talk." description="Questions about plans, partnerships or the platform? Write to us." />
      <section className="px-4 pb-28 md:px-8">
        <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-12">
          <div className="bezel lg:col-span-8">
            <div className="bezel-core p-7 md:p-9">
              <ContactForm />
            </div>
          </div>
          <div className="space-y-4 lg:col-span-4">
            {[
              ["mail", "Email", settings.email, `mailto:${settings.email}`],
              ["bell", "Phone", settings.phone, `tel:${settings.phone.replace(/\s/g, "")}`],
              ["globe", "Office", settings.address, undefined],
            ].map(([icon, label, value, href]) => (
              <div key={label} className="bezel">
                <div className="bezel-core flex gap-4 p-6">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-up/10 text-up"><Icon name={icon!} className="h-4 w-4" /></span>
                  <div>
                    <p className="text-xs text-mute">{label}</p>
                    {href ? <a href={href} className="mt-1 block hover:text-up">{value}</a> : <p className="mt-1">{value}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
