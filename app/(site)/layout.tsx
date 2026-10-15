import Script from "next/script";
import { getContent } from "@/lib/store";
import { getQuotes } from "@/lib/marketData";
import { getIntegrations } from "@/lib/integrations";
import { currentUser } from "@/lib/userAuth";
import { publicUser } from "@/lib/users";
import { DemoBanner } from "@/components/site/DemoBanner";
import { Footer } from "@/components/site/Footer";
import { Nav } from "@/components/site/Nav";
import { Preloader } from "@/components/site/Preloader";
import { QuotesProvider } from "@/components/site/QuotesProvider";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import { UserProvider } from "@/components/site/UserProvider";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [{ settings, pages }, quotes, user, { analytics }] = await Promise.all([getContent(), getQuotes(), currentUser(), getIntegrations()]);
  const gaId = /^G-[A-Z0-9]+$/i.test(analytics.gaId) ? analytics.gaId : "";
  return (
    <UserProvider initial={user ? publicUser(user) : null}>
      <QuotesProvider initial={quotes}>
        <SmoothScroll />
        <Preloader name={settings.siteName} />
        <div className="noise" aria-hidden />
        <Nav name={settings.siteName} />
        <main>{children}</main>
        <Footer settings={settings} pages={pages.filter((p) => p.showInFooter).map((p) => ({ slug: p.slug, title: p.title }))} />
        {settings.demoBanner && <DemoBanner text={settings.demoBanner} />}
      </QuotesProvider>
      {gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${gaId}');`}
          </Script>
        </>
      )}
    </UserProvider>
  );
}
