import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { getContent } from "@/lib/store";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument" });

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getContent();
  return {
    title: { default: `${settings.siteName} — ${settings.tagline}`, template: `%s · ${settings.siteName}` },
    description: settings.tagline,
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${instrument.variable}`} suppressHydrationWarning>
      <head>
        {/* Hide the intro preloader before hydration on repeat visits (prevents a flash). */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem("preloaded"))document.documentElement.classList.add("preloaded")}catch(e){}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
