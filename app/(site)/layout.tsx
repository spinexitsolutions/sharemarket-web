import { getContent } from "@/lib/store";
import { buildQuotes } from "@/lib/market";
import { Footer } from "@/components/site/Footer";
import { Nav } from "@/components/site/Nav";
import { Preloader } from "@/components/site/Preloader";
import { QuotesProvider } from "@/components/site/QuotesProvider";
import { SmoothScroll } from "@/components/site/SmoothScroll";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { settings, stocks } = await getContent();
  return (
    <QuotesProvider initial={buildQuotes(stocks)}>
      <SmoothScroll />
      <Preloader name={settings.siteName} />
      <div className="noise" aria-hidden />
      <Nav name={settings.siteName} />
      <main>{children}</main>
      <Footer settings={settings} />
    </QuotesProvider>
  );
}
